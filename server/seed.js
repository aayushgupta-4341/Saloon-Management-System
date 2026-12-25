// Sample data. It runs by itself on the first start when the database is empty.
// "npm run seed" deletes the sample data and creates it again.
const mongoose = require("mongoose");
const User = require("./models/User");
const Category = require("./models/Category");
const Salon = require("./models/Salon");
const Branch = require("./models/Branch");
const Stylist = require("./models/Stylist");
const Service = require("./models/Service");

// Photos client/public/images folder se aati hain. List: IMAGES_GUIDE.md
const img = (number) => `/images/image${number}.jpg`;

async function addSampleData() {
  if ((await Category.countDocuments()) > 0) return; // data already there

  // 1. categories
  const tree = {
    Men: ["Hair care", "Beard care", "Body care", "Facial"],
    Women: ["Hair care", "Hair styling", "Makeup", "Body care", "Facial", "Massage"],
    Children: ["Kids haircut", "Kids hairstyle"],
  };
  const main = {};
  const sub = {};
  for (const name of Object.keys(tree)) {
    main[name] = await Category.create({ name, slug: name.toLowerCase() });
    for (const subName of tree[name]) {
      const slug = name.toLowerCase() + "-" + subName.toLowerCase().replace(/ /g, "-");
      sub[name + ":" + subName] = await Category.create({ name: subName, slug, parent: main[name]._id });
    }
  }

  // 2. admin and owners
  await User.create({ name: "Admin User", mobile: "9000000000", role: "admin", isVerified: true });
  const owner1 = await User.create({ name: "Salon Owner", mobile: "9000000001", role: "owner", isVerified: true });
  const owner2 = await User.create({ name: "Second Owner", mobile: "9000000002", role: "owner", isVerified: true });
  const owner3 = await User.create({ name: "Rajiv Malhotra", mobile: "9000000003", role: "owner", isVerified: true });
  const owner4 = await User.create({ name: "Neha Sharma", mobile: "9000000004", role: "owner", isVerified: true });

  // 3. salons and their branches
  const bounce = await Salon.create({
    owner: owner1._id, name: "Bounce Stylist League", description: "Unisex salon with experienced stylists for hair, beard and skin care",
    phone: "8885544411", address: "1021/A, 12th Main, HAL 2nd Stage, Indiranagar", city: "Bangalore", state: "Karnataka",
    salonType: "Unisex", brands: ["L'Oréal", "Nivea"], gallery: [img(7), img(8), img(9), img(10), img(11), img(12)], status: "approved",
  });
  const royal = await Salon.create({
    owner: owner3._id, name: "Royal Crown Unisex Salon", description: "Premium grooming for men and kids with a relaxing lounge",
    phone: "9820012345", address: "Shop 4, Link Road, Andheri West", city: "Mumbai", state: "Maharashtra",
    salonType: "Unisex", brands: ["Schwarzkopf", "Gillette"], gallery: [img(13), img(14), img(15), img(16), img(17), img(18)], status: "approved",
  });
  const glow = await Salon.create({
    owner: owner4._id, name: "Glow & Grace Beauty Studio", description: "Bridal makeup, hair styling, facials and spa for women",
    phone: "9820067890", address: "Naupada Main Road, Thane West", city: "Thane", state: "Maharashtra",
    salonType: "Women", brands: ["Lakme", "Dove", "L'Oréal"], gallery: [img(19), img(20), img(21), img(22), img(23), img(24)], status: "approved",
  });
  // this salon stays "pending" so the admin can try the approve button
  await Salon.create({ owner: owner2._id, name: "Naturals Salon & Spa", city: "Bangalore", state: "Karnataka", salonType: "Unisex", gallery: [img(25), img(26), img(27)] });

  const branches = {
    Indiranagar: await Branch.create({ salon: bounce._id, name: "Indiranagar", address: "1021/A, 12th Main, HAL 2nd Stage", city: "Bangalore", area: "Indiranagar", phone: "8885544411", openingTime: "06:00", closingTime: "21:00", latitude: 12.9784, longitude: 77.6408 }),
    "RR Nagar": await Branch.create({ salon: bounce._id, name: "RR Nagar", address: "RR Nagar Main Road", city: "Bangalore", area: "RR Nagar", phone: "8885544422", openingTime: "09:00", closingTime: "20:00", latitude: 12.9266, longitude: 77.519 }),
    "Andheri West": await Branch.create({ salon: royal._id, name: "Andheri West", address: "Shop 4, Link Road, Andheri West", city: "Mumbai", area: "Andheri West", phone: "9820012345", openingTime: "09:00", closingTime: "21:00", latitude: 19.1364, longitude: 72.8296 }),
    "Bandra West": await Branch.create({ salon: royal._id, name: "Bandra West", address: "Hill Road, Bandra West", city: "Mumbai", area: "Bandra West", phone: "9820012346", openingTime: "10:00", closingTime: "21:00", latitude: 19.0596, longitude: 72.8295 }),
    Naupada: await Branch.create({ salon: glow._id, name: "Naupada", address: "Naupada Main Road, Thane West", city: "Thane", area: "Naupada", phone: "9820067890", openingTime: "10:00", closingTime: "20:00", latitude: 19.184, longitude: 72.971 }),
    "Hiranandani Estate": await Branch.create({ salon: glow._id, name: "Hiranandani Estate", address: "Hiranandani Estate, Ghodbunder Road", city: "Thane", area: "Hiranandani Estate", phone: "9820067891", openingTime: "10:00", closingTime: "20:00", latitude: 19.261, longitude: 72.978 }),
  };

  // 4. stylists with the services they provide (price in rupees, duration in minutes)
  // service = [name, main category, sub category, minutes, price, photo]
  const people = [
    { salon: bounce, name: "Pragathi", mobile: "9000000011", cats: ["Women"], area: "RR Nagar", years: 4, rating: 4.1, country: "India", languages: ["Kannada", "English"], skills: "Hair cut, Herbal facial", photo: img(28), gallery: [],
      services: [["Hair cut", "Women", "Hair care", 60, 600, img(29)], ["Herbal facial", "Women", "Facial", 50, 450, img(30)]] },
    { salon: bounce, name: "Adam", mobile: "9000000012", cats: ["Men", "Children"], area: "Indiranagar", years: 5, rating: 4.5, country: "Russia", languages: ["English", "Hindi"], skills: "French beard trim, Hair coloring", photo: img(31),
      gallery: [{ image: img(32), title: "Side-Quiff hairstyle" }, { image: img(33), title: "Royale beard" }, { image: img(34), title: "Classic fade" }],
      services: [["Hair dye", "Men", "Hair care", 60, 200, img(35)], ["Facial", "Men", "Facial", 50, 150, img(36)], ["Skin care", "Men", "Body care", 45, 400, img(37)], ["Hair cut", "Men", "Hair care", 60, 600, img(38)]] },
    { salon: bounce, name: "Abdulla", mobile: "9000000013", cats: ["Men"], area: "RR Nagar", years: 4, rating: 4.2, country: "India", languages: ["Hindi", "Urdu"], skills: "Hair cut, Royale beard", photo: img(39),
      gallery: [{ image: img(40), title: "Royale beard" }, { image: img(41), title: "Beard sculpt" }],
      services: [["Royale beard", "Men", "Beard care", 30, 599, img(42)]] },
    { salon: bounce, name: "Henna", mobile: "9000000014", cats: ["Women"], area: "Indiranagar", years: 6, rating: 3.8, country: "Germany", languages: ["English", "German"], skills: "Head massage, Skin care", photo: img(43), gallery: [],
      services: [["Head massage", "Women", "Massage", 40, 350, img(44)]] },

    { salon: royal, name: "Rohan Mehta", mobile: "9000000015", cats: ["Men"], area: "Andheri West", years: 7, rating: 4.7, country: "India", languages: ["Hindi", "English", "Marathi"], skills: "Hair cut, Fade, Hair styling", photo: img(45),
      gallery: [{ image: img(46), title: "Skin fade" }, { image: img(47), title: "Textured crop" }],
      services: [["Hair cut", "Men", "Hair care", 45, 500, img(48)], ["Classic fade", "Men", "Hair care", 45, 450, img(49)], ["Hair spa", "Men", "Hair care", 60, 800, img(50)]] },
    { salon: royal, name: "Imran Qureshi", mobile: "9000000016", cats: ["Men"], area: "Bandra West", years: 5, rating: 4.4, country: "India", languages: ["Hindi", "Urdu", "English"], skills: "Beard styling, Hot towel shave", photo: img(51),
      gallery: [{ image: img(52), title: "Full beard shaping" }],
      services: [["Beard trim", "Men", "Beard care", 30, 250, img(53)], ["Hot towel shave", "Men", "Beard care", 30, 300, img(54)], ["Head massage", "Men", "Body care", 30, 300, img(55)]] },
    { salon: royal, name: "Aarav Kapoor", mobile: "9000000017", cats: ["Children"], area: "Andheri West", years: 3, rating: 4.3, country: "India", languages: ["Hindi", "English"], skills: "Kids haircut, Kids hairstyle", photo: img(56),
      gallery: [{ image: img(57), title: "Kids cool cut" }],
      services: [["Kids haircut", "Children", "Kids haircut", 30, 300, img(58)], ["Kids hairstyle", "Children", "Kids hairstyle", 30, 350, img(59)]] },

    { salon: glow, name: "Priya Nair", mobile: "9000000018", cats: ["Women"], area: "Naupada", years: 8, rating: 4.8, country: "India", languages: ["Malayalam", "English", "Hindi"], skills: "Hair styling, Bridal makeup", photo: img(60),
      gallery: [{ image: img(61), title: "Bridal look" }, { image: img(62), title: "Soft curls" }],
      services: [["Hair styling", "Women", "Hair styling", 60, 900, img(63)], ["Bridal makeup", "Women", "Makeup", 120, 6000, img(64)], ["Party makeup", "Women", "Makeup", 60, 2500, img(65)]] },
    { salon: glow, name: "Sneha Patil", mobile: "9000000019", cats: ["Women"], area: "Hiranandani Estate", years: 6, rating: 4.6, country: "India", languages: ["Marathi", "Hindi", "English"], skills: "Facial, Hair colour", photo: img(66),
      gallery: [{ image: img(67), title: "Glow facial" }],
      services: [["Glow facial", "Women", "Facial", 60, 1200, img(68)], ["Hair colour", "Women", "Hair care", 90, 2500, img(69)]] },
    { salon: glow, name: "Meera Joshi", mobile: "9000000020", cats: ["Children", "Women"], area: "Naupada", years: 4, rating: 4.5, country: "India", languages: ["Marathi", "Hindi"], skills: "Kids haircut, Hair spa", photo: img(70),
      gallery: [],
      services: [["Kids haircut", "Children", "Kids haircut", 30, 350, img(71)], ["Hair spa", "Women", "Hair care", 60, 1000, img(72)]] },
    { salon: glow, name: "Anjali Verma", mobile: "9000000021", cats: ["Women"], area: "Hiranandani Estate", years: 5, rating: 4.2, country: "India", languages: ["Hindi", "English"], skills: "Body massage, Body spa", photo: img(73),
      gallery: [{ image: img(74), title: "Relaxing massage" }],
      services: [["Full body massage", "Women", "Massage", 60, 1800, img(75)], ["Body spa", "Women", "Body care", 75, 2200, img(76)]] },
  ];

  for (const p of people) {
    const user = await User.create({ name: p.name, mobile: p.mobile, role: "stylist", isVerified: true, photo: p.photo });
    const stylist = await Stylist.create({
      user: user._id, salon: p.salon._id, branch: branches[p.area]._id,
      categories: p.cats.map((c) => main[c]._id),
      specialization: p.skills, experience: p.years, languages: p.languages, country: p.country, gallery: p.gallery,
      ratingAverage: p.rating, ratingCount: 10,
    });
    for (const [name, mainName, subName, duration, price, image] of p.services) {
      await Service.create({ salon: p.salon._id, stylist: stylist._id, category: sub[mainName + ":" + subName]._id, name, duration, price, image });
    }
  }
  console.log("Sample data added (admin 9000000000, owners 9000000001 to 9000000004, stylists 9000000011 to 9000000021)");
}

module.exports = { addSampleData };

// Runs only for "npm run seed"
if (require.main === module) {
  (async () => {
    require("dotenv").config();
    await mongoose.connect(process.env.MONGODB_URI);
    await mongoose.connection.dropDatabase();
    await addSampleData();
    await mongoose.disconnect();
  })();
}
