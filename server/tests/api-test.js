// A simple test that walks through the whole app using the API.
// Start the server first (npm run dev), then run: npm run test:api
// It adds some test bookings, so use a practice database.
const API = process.env.API || "http://localhost:5000/api";
let passed = 0;
let failed = 0;

async function call(method, path, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = "Bearer " + token;
  const res = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const json = await res.json();
  return { status: res.status, ...json };
}

function check(name, condition, extra) {
  if (condition) {
    passed++;
    console.log("  PASS  " + name);
  } else {
    failed++;
    console.log("  FAIL  " + name + (extra ? "  -> " + extra : ""));
  }
}

// Logs in with OTP. New numbers also get registered.
async function login(mobile, name) {
  const sent = await call("POST", "/auth/send-otp", { mobile });
  if (!sent.success) throw new Error("send-otp failed: " + sent.message);
  const verified = await call("POST", "/auth/verify-otp", { mobile, otp: sent.data.demoOtp });
  if (verified.data.isNewUser) {
    const reg = await call("POST", "/auth/register", { signupToken: verified.data.signupToken, name, age: 25, gender: "Male", termsAccepted: true });
    return reg.data.token;
  }
  return verified.data.token;
}

// date a few days ahead in Indian time
function futureDate(days) {
  return new Date(Date.now() + 5.5 * 3600 * 1000 + days * 86400000).toISOString().slice(0, 10);
}

async function run() {
  console.log("Basic pages");
  check("health", (await call("GET", "/health")).success);
  const categories = await call("GET", "/categories");
  check("3 main categories", categories.data.length === 3);
  const all = await call("GET", "/stylists");
  check("11 stylists listed", all.data.length === 11);
  check("category filter (men)", (await call("GET", "/stylists?category=men")).data.length === 4);
  check("category filter (children)", (await call("GET", "/stylists?category=children")).data.length === 3);
  check("search filter (beard)", (await call("GET", "/stylists?q=beard")).data.length === 3);
  check("city filter (thane)", (await call("GET", "/stylists?city=thane")).data.length === 4);
  check("language filter (german)", (await call("GET", "/stylists?language=german")).data.length === 1);
  check("country filter (germany)", (await call("GET", "/stylists?country=germany")).data.length === 1);
  const menCategory0 = categories.data.find((c) => c.slug === "men");
  const beardSub = menCategory0.subs.find((s) => s.name === "Beard care");
  check("sub category filter (men, beard care)", (await call("GET", "/stylists?subs=" + beardSub._id)).data.map((s) => s.user.name).sort().join() === "Abdulla,Imran Qureshi");
  check("sort by experience", (await call("GET", "/stylists?sort=experience")).data[0].user.name === "Priya Nair");
  const adam = all.data.find((s) => s.user.name === "Adam");
  const abdulla = all.data.find((s) => s.user.name === "Abdulla");
  check("stylist detail", (await call("GET", "/stylists/" + adam._id)).data.user.name === "Adam");
  check("unknown stylist is 404", (await call("GET", "/stylists/abc")).status === 404);
  const adamServices = (await call("GET", "/services?stylist=" + adam._id)).data;
  check("Adam has 4 services", adamServices.length === 4);
  check("stylist page lists the services with photos", (await call("GET", "/stylists/" + adam._id)).data.services.length === 4 && adamServices.every((s) => s.image));
  const menServices = await call("GET", "/services?category=men");
  check("services of the Men category (with category and stylist)", menServices.data.length >= 8 && menServices.data.every((s) => s.category.name && s.stylist.user.name));
  const home = await call("GET", "/home");
  check("home data: stats, stylists, services, salons", home.data.stats.stylists === 11 && home.data.stats.salons === 3 && home.data.stylists.length === 8 && home.data.stylists[0].services.length > 0 && home.data.services.length > 0 && home.data.salons.length === 3);
  check("home: best stylist first", home.data.stylists[0].user.name === "Priya Nair");
  const salons = await call("GET", "/salons");
  const bounce = salons.data.find((s) => s.name === "Bounce Stylist League");
  check("only approved salons shown (3)", salons.data.length === 3 && bounce.branches.length === 2);
  check("salon has type, brands, photos and branch location", bounce.salonType === "Unisex" && bounce.brands.length === 2 && bounce.gallery.length === 6 && bounce.branches[0].latitude > 12);
  check("stylist gallery has titles and likes", adam.gallery.length === 3 && adam.gallery[0].likes === 0);
  check("salon detail has stylists", (await call("GET", "/salons/" + bounce._id)).data.stylists.length === 4);

  console.log("Login and signup");
  check("invalid mobile", (await call("POST", "/auth/send-otp", { mobile: "12345" })).status === 400);
  const sent = await call("POST", "/auth/send-otp", { mobile: "9876543210" });
  check("otp sent", sent.success && sent.data.demoOtp);
  check("resend too fast is blocked", (await call("POST", "/auth/send-otp", { mobile: "9876543210" })).status === 429);
  check("wrong otp", (await call("POST", "/auth/verify-otp", { mobile: "9876543210", otp: "000000" })).status === 400);
  const verified = await call("POST", "/auth/verify-otp", { mobile: "9876543210", otp: sent.data.demoOtp });
  check("new user needs signup", verified.data.isNewUser === true);
  check("register without OTP proof", (await call("POST", "/auth/register", { name: "Aayush", age: 22, gender: "Male", termsAccepted: true })).status === 401);
  check("register with bad name", (await call("POST", "/auth/register", { signupToken: verified.data.signupToken, name: "A1", age: 22, gender: "Male", termsAccepted: true })).status === 400);
  const reg = await call("POST", "/auth/register", { signupToken: verified.data.signupToken, name: "Aayush Gupta", age: 22, gender: "Male", termsAccepted: true });
  check("registered", reg.status === 201 && reg.data.token);
  const customer = reg.data.token;
  check("me works", (await call("GET", "/auth/me", null, customer)).data.user.name === "Aayush Gupta");
  check("me without login is 401", (await call("GET", "/auth/me")).status === 401);
  const customer2 = await login("9876543211", "Second Customer");
  const adamToken = await login("9000000012");
  const abdullaToken = await login("9000000013");
  const owner = await login("9000000001");
  const admin = await login("9000000000");

  console.log("Offer and likes");
  const offerBefore = await call("GET", "/offers/first-service", null, customer);
  check("first service offer is open (30%)", offerBefore.data.eligible === true && offerBefore.data.percent === 30);
  const likeUrl = "/stylists/" + adam._id + "/gallery/" + adam.gallery[0]._id + "/like";
  check("guest cannot like", (await call("POST", likeUrl)).status === 401);
  check("customer likes a photo", (await call("POST", likeUrl, null, customer)).data.likes === 1);
  const detailForCustomer = (await call("GET", "/stylists/" + adam._id, null, customer)).data;
  check("liked photo is marked for this customer", detailForCustomer.gallery[0].liked === true && detailForCustomer.gallery[0].likes === 1);
  check("like is taken back on second click", (await call("POST", likeUrl, null, customer)).data.likes === 0);

  console.log("Booking request");
  const day = futureDate(3);
  const pick = adamServices.filter((s) => s.name === "Hair cut" || s.name === "Facial").map((s) => s._id); // 60 + 50 = 110 minutes
  const book = (token, extra) => call("POST", "/appointments", { stylistId: adam._id, serviceIds: pick, date: day, time: "10:00", ...extra }, token);
  check("past date rejected", (await book(customer, { date: futureDate(-1) })).status === 400);
  check("outside salon hours rejected", (await book(customer, { time: "20:30" })).status === 400);
  check("odd minutes rejected", (await book(customer, { time: "10:10" })).status === 400);
  check("no date rejected", (await book(customer, { date: "" })).status === 400);
  check("stylist cannot book", (await book(adamToken)).status === 403);
  const first = await book(customer);
  check("first booking gets 30% off (750 - 225)", first.status === 201 && first.data.totalAmount === 525 && first.data.discountAmount === 225 && first.data.status === "REQUESTED");
  const id1 = first.data._id;
  check("offer is used now", (await call("GET", "/offers/first-service", null, customer)).data.eligible === false);

  console.log("Stylist actions");
  check("customer cannot accept", (await call("PUT", "/appointments/" + id1 + "/accept", null, customer)).status === 403);
  check("other stylist cannot accept", (await call("PUT", "/appointments/" + id1 + "/accept", null, abdullaToken)).status === 403);
  check("stylist sees the request", (await call("GET", "/appointments", null, adamToken)).data.length === 1);
  check("accepted", (await call("PUT", "/appointments/" + id1 + "/accept", null, adamToken)).data.status === "ACCEPTED");
  check("second customer gets 409 for same time", (await book(customer2, { time: "10:30" })).status === 409);
  check("cannot accept twice", (await call("PUT", "/appointments/" + id1 + "/accept", null, adamToken)).status === 409);

  console.log("Payment (demo mode)");
  check("payment config is demo", (await call("GET", "/payments/config", null, customer)).data.razorpayEnabled === false);
  check("bad payment type", (await call("POST", "/payments/create-order", { appointmentId: id1, type: "abc" }, customer)).status === 400);
  const order = await call("POST", "/payments/create-order", { appointmentId: id1, type: "advance" }, customer);
  check("advance is 30% (158 of 525)", order.data.mode === "demo" && order.data.amount === 158);
  check("other customer cannot pay it", (await call("POST", "/payments/create-order", { appointmentId: id1, type: "full" }, customer2)).status === 404);
  check("demo pay works", (await call("POST", "/payments/demo-pay", { paymentId: order.data.paymentId }, customer)).success);
  const afterPay = (await call("GET", "/appointments/" + id1, null, customer)).data;
  check("booking confirmed, advance paid", afterPay.status === "CONFIRMED" && afterPay.paymentStatus === "ADVANCE_PAID" && afterPay.remainingAmount === 367);
  check("paying twice is blocked", (await call("POST", "/payments/demo-pay", { paymentId: order.data.paymentId }, customer)).status === 404);
  check("paid booking cannot be cancelled", (await call("PUT", "/appointments/" + id1 + "/cancel", null, customer)).status === 409);
  check("remaining before service is blocked", (await call("POST", "/payments/create-order", { appointmentId: id1, type: "remaining" }, customer)).status === 409);
  check("completed", (await call("PUT", "/appointments/" + id1 + "/complete", null, adamToken)).data.status === "COMPLETED");
  const rest = await call("POST", "/payments/create-order", { appointmentId: id1, type: "remaining" }, customer);
  check("remaining amount 367", rest.data.amount === 367);
  await call("POST", "/payments/demo-pay", { paymentId: rest.data.paymentId }, customer);
  check("fully paid", (await call("GET", "/appointments/" + id1, null, customer)).data.paymentStatus === "PAID");
  check("payment history has 2", (await call("GET", "/payments/history", null, customer)).data.length === 2);

  console.log("Reviews");
  check("review without text", (await call("POST", "/reviews", { appointmentId: id1, rating: 5, comment: " " }, customer)).status === 400);
  check("review created", (await call("POST", "/reviews", { appointmentId: id1, rating: 5, comment: "Very good haircut" }, customer)).status === 201);
  check("duplicate review blocked", (await call("POST", "/reviews", { appointmentId: id1, rating: 4, comment: "again" }, customer)).status === 409);
  const adamAfter = (await call("GET", "/stylists/" + adam._id)).data;
  check("rating updated (4.5 x 10 + 5) / 11", adamAfter.ratingCount === 11 && adamAfter.ratingAverage === 4.55);
  check("reviews list", (await call("GET", "/stylists/" + adam._id + "/reviews")).data.length === 1);
  const homeAfter = await call("GET", "/home");
  check("review shows on the home page", homeAfter.data.reviews.length === 1 && homeAfter.data.reviews[0].customerName === "Aayush" && homeAfter.data.reviews[0].stylistName === "Adam");
  check("booking marked reviewed", (await call("GET", "/appointments/" + id1, null, customer)).data.reviewed === true);

  console.log("Chat and notifications");
  check("customer sends message", (await call("POST", "/appointments/" + id1 + "/messages", { text: "Hello, see you soon" }, customer)).status === 201);
  const chat = await call("GET", "/appointments/" + id1 + "/messages", null, adamToken);
  check("stylist reads message", chat.data.length === 1 && chat.data[0].text === "Hello, see you soon");
  check("outsider cannot read chat", (await call("GET", "/appointments/" + id1 + "/messages", null, customer2)).status === 403);
  check("empty message rejected", (await call("POST", "/appointments/" + id1 + "/messages", { text: "  " }, customer)).status === 400);
  const notes = await call("GET", "/notifications", null, adamToken);
  check("stylist has notifications", notes.data.unreadCount >= 3);
  check("mark one read", (await call("PUT", "/notifications/" + notes.data.items[0]._id + "/read", null, adamToken)).data.isRead === true);
  await call("PUT", "/notifications/read-all", null, adamToken);
  check("mark all read", (await call("GET", "/notifications", null, adamToken)).data.unreadCount === 0);

  console.log("New time, reject, cancel");
  const day2 = futureDate(4);
  const single = [adamServices.find((s) => s.name === "Hair dye")._id];
  const b2 = (await call("POST", "/appointments", { stylistId: adam._id, serviceIds: single, date: day2, time: "09:00" }, customer)).data._id;
  check("propose bad time", (await call("PUT", "/appointments/" + b2 + "/reschedule", { date: day2, time: "23:00" }, adamToken)).status === 400);
  check("propose new time", (await call("PUT", "/appointments/" + b2 + "/reschedule", { date: day2, time: "11:00" }, adamToken)).data.status === "RESCHEDULE_PROPOSED");
  const confirmed = await call("PUT", "/appointments/" + b2 + "/confirm-reschedule", null, customer);
  check("customer confirms new time", confirmed.data.status === "ACCEPTED" && confirmed.data.startMinutes === 660);
  const b3 = (await call("POST", "/appointments", { stylistId: adam._id, serviceIds: single, date: day2, time: "15:00" }, customer)).data._id;
  await call("PUT", "/appointments/" + b3 + "/reschedule", { date: day2, time: "16:00" }, adamToken);
  check("customer declines new time", (await call("PUT", "/appointments/" + b3 + "/decline-reschedule", null, customer)).data.status === "CANCELLED");
  const b4 = (await call("POST", "/appointments", { stylistId: adam._id, serviceIds: single, date: day2, time: "17:00" }, customer)).data._id;
  check("stylist rejects", (await call("PUT", "/appointments/" + b4 + "/reject", null, adamToken)).data.status === "REJECTED");
  const b5 = (await call("POST", "/appointments", { stylistId: adam._id, serviceIds: single, date: day2, time: "18:00" }, customer)).data._id;
  check("customer cancels", (await call("PUT", "/appointments/" + b5 + "/cancel", null, customer)).data.status === "CANCELLED");

  const failOrder = await call("POST", "/payments/create-order", { appointmentId: b2, type: "full" }, customer);
  check("demo payment can fail", (await call("POST", "/payments/demo-fail", { paymentId: failOrder.data.paymentId }, customer)).success);
  check("failed payment keeps the booking accepted", (await call("GET", "/appointments/" + b2, null, customer)).data.status === "ACCEPTED");
  check("failed payment is in the history", (await call("GET", "/payments/history", null, customer)).data.some((p) => p.status === "failed"));

  console.log("Dashboards");
  check("customer dashboard", (await call("GET", "/dashboard", null, customer)).data.stats.length === 4);
  const stylistDash = await call("GET", "/dashboard", null, adamToken);
  check("stylist dashboard", stylistDash.data.stats.find((s) => s.label === "Completed").value === 1);
  const ownerDash = await call("GET", "/dashboard", null, owner);
  check("owner revenue is 525", ownerDash.data.stats.find((s) => s.label === "Total revenue").value === 525);
  check("owner sees all bookings", (await call("GET", "/appointments", null, owner)).data.length === 5);
  const adminDash = await call("GET", "/dashboard", null, admin);
  check("admin dashboard", adminDash.data.stats.find((s) => s.label === "Salons waiting for approval").value === 1);

  console.log("Salon owner");
  const mine = await call("GET", "/owner/salon", null, owner);
  check("owner sees own salon", mine.data.salon.name === "Bounce Stylist League");
  check("customer cannot use owner pages", (await call("GET", "/owner/salon", null, customer)).status === 403);
  check("bad branch rejected", (await call("POST", "/owner/branches", { name: "X" }, owner)).status === 400);
  const branch = await call("POST", "/owner/branches", { name: "Whitefield", city: "Bangalore", area: "Whitefield", openingTime: "10:00", closingTime: "20:00" }, owner);
  check("branch added", branch.status === 201);
  const menCategory = categories.data.find((c) => c.slug === "men");
  check("bad stylist mobile rejected", (await call("POST", "/owner/stylists", { name: "Rohit Sharma", mobile: "123", branchId: branch.data._id, specialization: "Hair cut" }, owner)).status === 400);
  const newStylist = await call("POST", "/owner/stylists", { name: "Rohit Sharma", mobile: "9111111111", branchId: branch.data._id, specialization: "Hair cut", experience: 3, languages: "Hindi, English", categoryIds: [menCategory._id] }, owner);
  check("stylist added", newStylist.status === 201);
  check("same mobile again is 409", (await call("POST", "/owner/stylists", { name: "Rohit Sharma", mobile: "9111111111", branchId: branch.data._id, specialization: "Hair cut" }, owner)).status === 409);
  check("bad photo link rejected", (await call("POST", "/owner/services", { stylistId: newStylist.data._id, categoryId: menCategory.subs[0]._id, name: "Hair cut", price: 300, duration: 30, image: "javascript:alert(1)" }, owner)).status === 400);
  check("bad price rejected", (await call("POST", "/owner/services", { stylistId: newStylist.data._id, categoryId: menCategory.subs[0]._id, name: "Hair cut", price: 0, duration: 30 }, owner)).status === 400);
  const newService = await call("POST", "/owner/services", { stylistId: newStylist.data._id, categoryId: menCategory.subs[0]._id, name: "Hair cut", price: 300, duration: 30, image: "https://example.com/haircut.jpg" }, owner);
  check("service added with a photo link", newService.status === 201 && newService.data.image === "https://example.com/haircut.jpg");
  check("service updated", (await call("PUT", "/owner/services/" + newService.data._id, { price: 350 }, owner)).data.price === 350);
  const ownerStylists = await call("GET", "/owner/stylists", null, owner);
  check("owner stylist list has services", ownerStylists.data.length === 5 && ownerStylists.data.find((s) => s._id === newStylist.data._id).services.length === 1);
  check("new stylist is visible to customers", (await call("GET", "/stylists")).data.length === 12);
  check("service removed", (await call("DELETE", "/owner/services/" + newService.data._id, null, owner)).success);
  const secondOwner = await login("9000000002");
  check("other owner cannot touch my service", (await call("PUT", "/owner/services/" + newService.data._id, { price: 1 }, secondOwner)).status === 404);

  console.log("Admin");
  check("customer cannot use admin pages", (await call("GET", "/admin/salons", null, customer)).status === 403);
  const adminSalons = await call("GET", "/admin/salons", null, admin);
  check("admin sees 4 salons", adminSalons.data.length === 4);
  const pendingSalon = adminSalons.data.find((s) => s.status === "pending");
  check("bad status rejected", (await call("PUT", "/admin/salons/" + pendingSalon._id + "/status", { status: "xyz" }, admin)).status === 400);
  check("salons show branch and stylist counts", adminSalons.data.find((s) => s.name === "Bounce Stylist League").stylistCount === 5);
  const adminBookings = await call("GET", "/admin/bookings", null, admin);
  check("admin sees all bookings", adminBookings.data.length === 5 && adminBookings.data[0].customer.name);
  check("admin booking filter", (await call("GET", "/admin/bookings?status=COMPLETED", null, admin)).data.length === 1);
  check("admin cannot use booking pages as customer", (await call("GET", "/admin/bookings", null, customer)).status === 403);
  check("bad booking change rejected", (await call("PUT", "/admin/bookings/" + id1 + "/status", { status: "ACCEPTED" }, admin)).status === 409);
  check("admin cancels an accepted booking", (await call("PUT", "/admin/bookings/" + b2 + "/status", { status: "CANCELLED" }, admin)).data.status === "CANCELLED");
  const adminPayments = await call("GET", "/admin/payments", null, admin);
  check("admin payment overview (525 paid, 1 failed)", adminPayments.data.totalPaid === 525 && adminPayments.data.paidCount === 2 && adminPayments.data.failedCount === 1);
  check("approve salon", (await call("PUT", "/admin/salons/" + pendingSalon._id + "/status", { status: "approved" }, admin)).data.status === "approved");
  check("approved salon is listed", (await call("GET", "/salons")).data.length === 4);
  const users = await call("GET", "/admin/users", null, admin);
  const target = users.data.find((u) => u.mobile === "9876543211");
  check("suspend user", (await call("PUT", "/admin/users/" + target._id + "/status", { status: "suspended" }, admin)).data.status === "suspended");
  check("suspended user is blocked", (await call("GET", "/auth/me", null, customer2)).status === 403);
  await call("PUT", "/admin/users/" + target._id + "/status", { status: "active" }, admin);
  check("add category", (await call("POST", "/admin/categories", { name: "Spa" }, admin)).status === 201);
  check("duplicate category is 409", (await call("POST", "/admin/categories", { name: "Spa" }, admin)).status === 409);
  check("add sub category", (await call("POST", "/admin/categories", { name: "Massage", parentId: menCategory._id }, admin)).status === 201);

  console.log("Stylist settings and uploads");
  check("stylist profile", (await call("GET", "/stylist/me", null, adamToken)).data.specialization.length > 0);
  check("update stylist profile", (await call("PUT", "/stylist/me", { specialization: "Beard styling, Hair color", experience: 6, languages: "English, Hindi, Kannada" }, adamToken)).data.languages.length === 3);
  const offDay = futureDate(6);
  check("add day off", (await call("POST", "/stylist/me/off-days", { date: offDay }, adamToken)).data.offDays.includes(offDay));
  check("cannot book on day off", (await call("POST", "/appointments", { stylistId: adam._id, serviceIds: single, date: offDay, time: "10:00" }, customer)).status === 400);
  check("remove day off", (await call("PUT", "/stylist/me/off-days/remove", { date: offDay }, adamToken)).data.offDays.length === 0);

  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  async function upload(path, token, file, fields = {}) {
    const form = new FormData();
    Object.keys(fields).forEach((k) => form.append(k, fields[k]));
    if (file) form.append("image", file.blob, file.name);
    const res = await fetch(API + path, { method: "POST", headers: { Authorization: "Bearer " + token }, body: form });
    return { status: res.status, ...(await res.json()) };
  }
  const goodImage = { blob: new Blob([png], { type: "image/png" }), name: "a.png" };
  check("profile photo upload", (await upload("/users/photo", customer, goodImage)).data.user.photo.startsWith("/uploads/"));
  const gallery = await upload("/stylist/me/photos", adamToken, goodImage, { type: "gallery" });
  check("gallery upload (3 sample photos + 1)", gallery.status === 201 && gallery.data.gallery.length === 4);
  const cert = await upload("/stylist/me/photos", adamToken, goodImage, { type: "certificate", title: "Hair Academy" });
  check("certificate upload", cert.data.certifications[0].title === "Hair Academy");
  const photoUrl = gallery.data.gallery[3].image;
  const served = await fetch(API.replace("/api", "") + photoUrl);
  check("uploaded photo can be opened", served.status === 200);
  check("text file rejected", (await upload("/users/photo", customer, { blob: new Blob(["hello"], { type: "text/plain" }), name: "a.txt" })).status === 400);
  check("no file rejected", (await upload("/users/photo", customer, null)).status === 400);
  check("remove gallery photo", (await call("PUT", "/stylist/me/photos/remove", { type: "gallery", index: 3 }, adamToken)).data.gallery.length === 3);

  const keepService = await call("POST", "/owner/services", { stylistId: newStylist.data._id, categoryId: menCategory.subs[0]._id, name: "Photo test", price: 100, duration: 30 }, owner);
  const servicePhoto = await upload("/owner/services/" + keepService.data._id + "/image", owner, goodImage);
  check("owner uploads a service photo", servicePhoto.status === 200 && servicePhoto.data.image.startsWith("/uploads/"));
  const salonPhoto = await upload("/owner/salon/photos", owner, goodImage);
  check("owner adds salon photo", salonPhoto.status === 201 && salonPhoto.data.gallery.length === 7);
  check("owner removes salon photo", (await call("PUT", "/owner/salon/photos/remove", { index: 6 }, owner)).data.gallery.length === 6);
  check("owner saves type and brands", (await call("POST", "/owner/salon", { name: "Bounce Stylist League", city: "Bangalore", salonType: "Women", brands: "Lakme, Nivea, Dove" }, owner)).data.brands.length === 3);
  check("bad latitude rejected", (await call("POST", "/owner/branches", { name: "Y", city: "B", area: "Z", latitude: "200", longitude: "10" }, owner)).status === 400);
  check("branch with location", (await call("POST", "/owner/branches", { name: "Koramangala", city: "Bangalore", area: "Koramangala", latitude: "12.93", longitude: "77.62" }, owner)).data.latitude === 12.93);

  check("owner renames a stylist", (await call("PUT", "/owner/stylists/" + newStylist.data._id, { name: "Rohit Verma" }, owner)).success);
  check("bad stylist name rejected", (await call("PUT", "/owner/stylists/" + newStylist.data._id, { name: "R2" }, owner)).status === 400);
  check("bad stylist photo link rejected", (await call("PUT", "/owner/stylists/" + newStylist.data._id, { photo: "javascript:alert(1)" }, owner)).status === 400);
  const stylistPhoto = await upload("/owner/stylists/" + newStylist.data._id + "/photo", owner, goodImage);
  check("owner uploads the photo of a stylist", stylistPhoto.status === 200 && stylistPhoto.data.photo.startsWith("/uploads/"));
  const renamed = (await call("GET", "/stylists")).data.find((s) => s.user.name === "Rohit Verma");
  check("new name and photo show to customers", renamed && renamed.user.photo.startsWith("/uploads/"));
  check("photo link for a stylist", (await call("PUT", "/owner/stylists/" + newStylist.data._id, { photo: "https://example.com/rohit.jpg" }, owner)).success);
  check("other owner cannot change my stylist", (await upload("/owner/stylists/" + newStylist.data._id + "/photo", secondOwner, goodImage)).status === 404);

  console.log("Customer profile");
  check("bad location", (await call("PUT", "/users/profile", { name: "Aayush Gupta", age: 23, gender: "Male", location: "ab" }, customer)).status === 400);
  const updated = await call("PUT", "/users/profile", { name: "Aayush Gupta", age: 23, gender: "Male", location: "Bhiwandi, Mumbai" }, customer);
  check("profile saved", updated.data.user.location === "Bhiwandi, Mumbai" && updated.data.user.age === 23);

  console.log("\n" + passed + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
}

run().catch((error) => {
  console.log("Test stopped:", error.message);
  process.exit(1);
});
