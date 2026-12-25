const mongoose = require("mongoose");
const Category = require("../models/Category");
const Salon = require("../models/Salon");
const Branch = require("../models/Branch");
const Stylist = require("../models/Stylist");
const Service = require("../models/Service");
const Review = require("../models/Review");
const Appointment = require("../models/Appointment");
const { ok, fail } = require("../utils/response");

// Main categories with their sub categories
exports.getCategories = async (req, res) => {
  const all = await Category.find({ status: "active" }).sort({ name: 1 });
  const mains = all.filter((c) => !c.parent);
  const result = mains.map((main) => ({
    _id: main._id,
    name: main.name,
    slug: main.slug,
    subs: all.filter((c) => String(c.parent) === String(main._id)).map((c) => ({ _id: c._id, name: c.name })),
  }));
  ok(res, result);
};

// Customers only see active stylists of approved salons
async function getVisibleStylists() {
  const stylists = await Stylist.find({ status: "active" })
    .populate("user", "name photo status")
    .populate("branch")
    .populate("salon", "name status city brands salonType phone gallery")
    .populate("categories", "name slug");

  return stylists.filter(
    (s) => s.user && s.user.status === "active" && s.salon && s.salon.status === "approved" && s.branch && s.branch.status === "active"
  );
}

// The gallery keeps the ids of the people who liked a photo. The website only needs the count.
function stylistForWebsite(stylist, userId, services = []) {
  const data = stylist.toObject();
  data.services = services; // what this stylist offers, shown on the cards
  data.gallery = data.gallery.map((item) => ({
    _id: item._id,
    image: item.image,
    title: item.title,
    likes: item.likedBy.length,
    liked: !!userId && item.likedBy.some((id) => String(id) === String(userId)),
  }));
  return data;
}

// Active services of the given stylists, grouped by stylist id
async function servicesByStylist(stylists) {
  const services = await Service.find({ stylist: { $in: stylists.map((s) => s._id) }, status: "active" })
    .sort({ price: 1 })
    .populate("category", "name");
  const grouped = {};
  services.forEach((service) => {
    const key = String(service.stylist);
    grouped[key] = grouped[key] || [];
    grouped[key].push(service);
  });
  return grouped;
}

exports.getStylists = async (req, res) => {
  const { category, q, sort, city, language, country, salon, subs } = req.query;
  let list = await getVisibleStylists();

  // sub categories: keep stylists who have an active service in one of them
  if (subs) {
    const subIds = subs.split(",").filter((id) => mongoose.isValidObjectId(id));
    const services = await Service.find({ category: { $in: subIds }, status: "active" }).select("stylist");
    const stylistIds = services.map((s) => String(s.stylist));
    list = list.filter((s) => stylistIds.includes(String(s._id)));
  }
  if (country) list = list.filter((s) => s.country.toLowerCase().includes(country.toLowerCase()));

  if (category) list = list.filter((s) => s.categories.some((c) => c.slug === category));
  if (salon) list = list.filter((s) => String(s.salon._id) === salon);
  if (city) list = list.filter((s) => s.branch.city.toLowerCase().includes(city.toLowerCase()));
  if (language) list = list.filter((s) => s.languages.some((l) => l.toLowerCase().includes(language.toLowerCase())));
  if (q) {
    const text = q.toLowerCase();
    list = list.filter((s) => (s.user.name + " " + s.specialization).toLowerCase().includes(text));
  }

  if (sort === "experience") list.sort((a, b) => b.experience - a.experience);
  else list.sort((a, b) => b.ratingAverage - a.ratingAverage);

  const grouped = await servicesByStylist(list);
  ok(res, list.map((s) => stylistForWebsite(s, null, grouped[String(s._id)] || [])));
};

exports.getStylist = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Stylist not found");
  const list = await getVisibleStylists();
  const stylist = list.find((s) => String(s._id) === req.params.id);
  if (!stylist) return fail(res, 404, "Stylist not found");
  const grouped = await servicesByStylist([stylist]);
  ok(res, stylistForWebsite(stylist, req.user && req.user._id, grouped[String(stylist._id)] || []));
};

// A customer likes a work photo, or takes the like back
exports.toggleGalleryLike = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Stylist not found");
  const stylist = await Stylist.findById(req.params.id);
  const item = stylist && stylist.gallery.id(req.params.itemId);
  if (!item) return fail(res, 404, "Photo not found");

  const alreadyLiked = item.likedBy.some((id) => String(id) === String(req.user._id));
  if (alreadyLiked) item.likedBy = item.likedBy.filter((id) => String(id) !== String(req.user._id));
  else item.likedBy.push(req.user._id);
  await stylist.save();
  ok(res, { likes: item.likedBy.length, liked: !alreadyLiked });
};

exports.getServices = async (req, res) => {
  const { stylist, ids, category } = req.query;
  const filter = { status: "active" };
  if (stylist) {
    if (!mongoose.isValidObjectId(stylist)) return fail(res, 400, "Invalid stylist id");
    filter.stylist = stylist;
  } else if (ids) {
    filter._id = { $in: ids.split(",").filter((id) => mongoose.isValidObjectId(id)) };
  } else if (category) {
    // all services of a main category (Men, Women, Children)
    const main = await Category.findOne({ slug: category, parent: null });
    if (!main) return ok(res, []);
    const subs = await Category.find({ parent: main._id });
    filter.category = { $in: subs.map((s) => s._id) };
  } else {
    return ok(res, []);
  }

  let services = await Service.find(filter)
    .sort({ name: 1 })
    .populate("category", "name")
    .populate({ path: "stylist", select: "user", populate: { path: "user", select: "name photo" } });

  if (category) {
    // only services of stylists that customers can see
    const visibleIds = (await getVisibleStylists()).map((s) => String(s._id));
    services = services.filter((s) => s.stylist && visibleIds.includes(String(s.stylist._id)));
  }
  ok(res, services);
};

exports.getStylistReviews = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Stylist not found");
  const reviews = await Review.find({ stylist: req.params.id }).sort({ createdAt: -1 }).limit(50).populate("customer", "name");
  ok(res, reviews);
};

exports.getSalons = async (req, res) => {
  const salons = await Salon.find({ status: "approved" }).sort({ name: 1 });
  const branches = await Branch.find({ salon: { $in: salons.map((s) => s._id) }, status: "active" });
  const result = salons.map((salon) => ({
    ...salon.toObject(),
    branches: branches.filter((b) => String(b.salon) === String(salon._id)),
  }));
  ok(res, result);
};

exports.getSalon = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return fail(res, 404, "Salon not found");
  const salon = await Salon.findOne({ _id: req.params.id, status: "approved" });
  if (!salon) return fail(res, 404, "Salon not found");
  const branches = await Branch.find({ salon: salon._id, status: "active" });
  const stylists = (await getVisibleStylists()).filter((s) => String(s.salon._id) === String(salon._id));
  ok(res, { salon, branches, stylists });
};

// Everything the home page needs in one call
exports.getHome = async (req, res) => {
  const visible = await getVisibleStylists();
  visible.sort((a, b) => b.ratingAverage - a.ratingAverage);
  const grouped = await servicesByStylist(visible);

  const top = visible.slice(0, 8).map((s) => stylistForWebsite(s, null, grouped[String(s._id)] || []));

  // featured services: the cheapest service of each of the best stylists
  const featured = [];
  visible.slice(0, 8).forEach((stylist) => {
    const first = (grouped[String(stylist._id)] || [])[0];
    if (first) featured.push({ ...first.toObject(), stylist: { _id: stylist._id, name: stylist.user.name } });
  });

  const salons = await Salon.find({ status: "approved" }).sort({ createdAt: 1 });
  const branches = await Branch.find({ salon: { $in: salons.map((s) => s._id) }, status: "active" });
  const salonList = salons.slice(0, 3).map((salon) => ({
    ...salon.toObject(),
    branches: branches.filter((b) => String(b.salon) === String(salon._id)),
  }));

  const reviews = await Review.find().sort({ createdAt: -1 }).limit(6).populate("customer", "name").populate({ path: "stylist", select: "user", populate: { path: "user", select: "name" } });

  const rated = visible.filter((s) => s.ratingCount > 0);
  const average = rated.length ? rated.reduce((sum, s) => sum + s.ratingAverage, 0) / rated.length : 0;
  const serviceCount = Object.values(grouped).reduce((sum, list) => sum + list.length, 0);

  ok(res, {
    stats: { stylists: visible.length, salons: salons.length, services: serviceCount, rating: Math.round(average * 10) / 10 },
    stylists: top,
    services: featured,
    salons: salonList,
    reviews: reviews.map((r) => ({
      _id: r._id,
      rating: r.rating,
      comment: r.comment,
      customerName: r.customer ? r.customer.name.split(" ")[0] : "Customer",
      stylistName: r.stylist && r.stylist.user ? r.stylist.user.name : "",
    })),
  });
};
