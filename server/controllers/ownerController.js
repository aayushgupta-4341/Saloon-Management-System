const mongoose = require("mongoose");
const Salon = require("../models/Salon");
const Branch = require("../models/Branch");
const Stylist = require("../models/Stylist");
const Service = require("../models/Service");
const User = require("../models/User");
const { ok, fail } = require("../utils/response");
const { isValidMobile } = require("../utils/helpers");

// A service photo link must start with http:// or https://
const isImageLink = (text) => /^(https?:\/\/|\/images\/)\S+$/.test(String(text));

// Finds the salon of the logged in owner
const findMySalon = (req) => Salon.findOne({ owner: req.user._id });

exports.getMySalon = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return ok(res, { salon: null, branches: [] });
  const branches = await Branch.find({ salon: salon._id });
  ok(res, { salon, branches });
};

exports.saveSalon = async (req, res) => {
  const { name, description, phone, address, city, state, salonType, brands } = req.body;
  if (!name || !name.trim() || !city || !city.trim()) return fail(res, 400, "Salon name and city are required");
  if (phone && !isValidMobile(phone)) return fail(res, 400, "Mobile number you entered is invalid");

  let salon = await findMySalon(req);
  if (!salon) salon = new Salon({ owner: req.user._id }); // new salons wait for the admin to approve
  salon.name = name.trim();
  salon.description = description;
  salon.phone = phone;
  salon.address = address;
  salon.city = city.trim();
  salon.state = state;
  if (salonType) salon.salonType = salonType;
  if (brands !== undefined) salon.brands = String(brands).split(",").map((b) => b.trim()).filter(Boolean);
  await salon.save();
  ok(res, salon, "Salon saved", 201);
};

exports.addBranch = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return fail(res, 400, "Please create your salon first");
  const { name, address, city, area, phone, openingTime, closingTime, panNumber, latitude, longitude } = req.body;
  if (!name || !city || !area) return fail(res, 400, "Branch name, city and area are required");
  if ((latitude && Math.abs(Number(latitude)) > 90) || (longitude && Math.abs(Number(longitude)) > 180)) return fail(res, 400, "Latitude or longitude is invalid");
  if (phone && !isValidMobile(phone)) return fail(res, 400, "Mobile number you entered is invalid");
  if (panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) return fail(res, 400, "PAN number is invalid");
  if (openingTime && closingTime && openingTime >= closingTime) return fail(res, 400, "Closing time must be after opening time");

  const branch = await Branch.create({
    salon: salon._id, name, address, city, area, phone, openingTime, closingTime, panNumber,
    latitude: latitude ? Number(latitude) : undefined,
    longitude: longitude ? Number(longitude) : undefined,
  });
  ok(res, branch, "Branch added", 201);
};

exports.updateBranch = async (req, res) => {
  const salon = await findMySalon(req);
  const branch = salon && mongoose.isValidObjectId(req.params.id) ? await Branch.findOne({ _id: req.params.id, salon: salon._id }) : null;
  if (!branch) return fail(res, 404, "Branch not found");
  ["name", "address", "city", "area", "phone", "openingTime", "closingTime", "latitude", "longitude", "status"].forEach((field) => {
    if (req.body[field] !== undefined) branch[field] = req.body[field];
  });
  await branch.save();
  ok(res, branch, "Branch updated");
};

// ---------- salon photos (the "chair photos") ----------
exports.addSalonPhoto = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return fail(res, 400, "Please create your salon first");
  if (!req.file) return fail(res, 400, "Please choose an image");
  if (salon.gallery.length >= 10) return fail(res, 400, "You can add up to 10 photos");
  salon.gallery.push("/uploads/" + req.file.filename);
  await salon.save();
  ok(res, salon, "Photo added", 201);
};

exports.removeSalonPhoto = async (req, res) => {
  const salon = await findMySalon(req);
  const index = Number(req.body.index);
  if (!salon || !Number.isInteger(index) || index < 0 || index >= salon.gallery.length) return fail(res, 400, "Photo not found");
  salon.gallery.splice(index, 1);
  await salon.save();
  ok(res, salon, "Photo removed");
};

// ---------- stylists ----------
exports.getMyStylists = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return ok(res, []);
  const stylists = await Stylist.find({ salon: salon._id }).populate("user", "name mobile").populate("branch", "name area").populate("categories", "name");
  const services = await Service.find({ salon: salon._id, status: "active" }).populate("category", "name");
  const result = stylists.map((s) => ({
    ...s.toObject(),
    services: services.filter((sv) => String(sv.stylist) === String(s._id)),
  }));
  ok(res, result);
};

exports.addStylist = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return fail(res, 400, "Please create your salon first");
  const { name, mobile, branchId, specialization, experience, languages, qualification, categoryIds, country, photo } = req.body;

  if (!name || !/^[A-Za-z ]{3,40}$/.test(name.trim())) return fail(res, 400, "Name should have 3 to 40 letters only");
  if (!isValidMobile(mobile)) return fail(res, 400, "Mobile number you entered is invalid");
  if (!specialization || !specialization.trim()) return fail(res, 400, "Please enter the specialization");
  if (!mongoose.isValidObjectId(branchId)) return fail(res, 400, "Please select a branch");
  const branch = await Branch.findOne({ _id: branchId, salon: salon._id });
  if (!branch) return fail(res, 400, "Please select a branch");
  if (await User.findOne({ mobile })) return fail(res, 409, "This mobile number is already registered");
  if (photo && !isImageLink(photo)) return fail(res, 400, "Photo link should start with http:// or https://");

  // The stylist logs in with this mobile number and OTP
  const user = await User.create({ name: name.trim(), mobile, role: "stylist", isVerified: true, photo: photo || undefined });
  const stylist = await Stylist.create({
    user: user._id,
    salon: salon._id,
    branch: branch._id,
    categories: Array.isArray(categoryIds) ? categoryIds.filter((id) => mongoose.isValidObjectId(id)) : [],
    qualification,
    country: country && country.trim() ? country.trim() : "India",
    specialization: specialization.trim(),
    experience: Number(experience) || 0,
    languages: String(languages || "").split(",").map((l) => l.trim()).filter(Boolean),
  });
  ok(res, stylist, "Stylist added", 201);
};

exports.updateStylist = async (req, res) => {
  const salon = await findMySalon(req);
  const stylist = salon && mongoose.isValidObjectId(req.params.id) ? await Stylist.findOne({ _id: req.params.id, salon: salon._id }) : null;
  if (!stylist) return fail(res, 404, "Stylist not found");
  if (req.body.status) stylist.status = req.body.status;
  if (req.body.specialization) stylist.specialization = req.body.specialization;
  if (req.body.experience !== undefined) stylist.experience = Number(req.body.experience) || 0;

  // the name and the photo are saved in the user of the stylist
  if (req.body.name !== undefined) {
    if (!/^[A-Za-z ]{3,40}$/.test(String(req.body.name).trim())) return fail(res, 400, "Name should have 3 to 40 letters only");
    await User.findByIdAndUpdate(stylist.user, { name: String(req.body.name).trim() });
  }
  if (req.body.photo !== undefined) {
    if (req.body.photo && !isImageLink(req.body.photo)) return fail(res, 400, "Photo link should start with http:// or https://");
    await User.findByIdAndUpdate(stylist.user, { photo: req.body.photo });
  }
  await stylist.save();
  ok(res, stylist, "Stylist updated");
};

// ---------- services ----------
exports.addService = async (req, res) => {
  const salon = await findMySalon(req);
  if (!salon) return fail(res, 400, "Please create your salon first");
  const { stylistId, categoryId, name, price, duration, description, image } = req.body;

  const stylist = mongoose.isValidObjectId(stylistId) ? await Stylist.findOne({ _id: stylistId, salon: salon._id }) : null;
  if (!stylist) return fail(res, 400, "Please select a stylist");
  if (!mongoose.isValidObjectId(categoryId)) return fail(res, 400, "Please select a category");
  if (!name || !name.trim()) return fail(res, 400, "Please enter the service name");
  if (!(Number(price) >= 1)) return fail(res, 400, "Price should be at least 1 rupee");
  if (!(Number(duration) >= 15)) return fail(res, 400, "Duration should be at least 15 minutes");
  if (image && !isImageLink(image)) return fail(res, 400, "Photo link should start with http:// or https://");

  const service = await Service.create({
    salon: salon._id,
    stylist: stylist._id,
    category: categoryId,
    name: name.trim(),
    description,
    image: image || undefined,
    price: Number(price),
    duration: Number(duration),
  });
  ok(res, service, "Service added", 201);
};

exports.updateService = async (req, res) => {
  const salon = await findMySalon(req);
  const service = salon && mongoose.isValidObjectId(req.params.id) ? await Service.findOne({ _id: req.params.id, salon: salon._id }) : null;
  if (!service) return fail(res, 404, "Service not found");
  if (req.body.name) service.name = req.body.name;
  if (req.body.image !== undefined) {
    if (req.body.image && !isImageLink(req.body.image)) return fail(res, 400, "Photo link should start with http:// or https://");
    service.image = req.body.image;
  }
  if (req.body.price !== undefined) {
    if (!(Number(req.body.price) >= 1)) return fail(res, 400, "Price should be at least 1 rupee");
    service.price = Number(req.body.price);
  }
  if (req.body.duration !== undefined) {
    if (!(Number(req.body.duration) >= 15)) return fail(res, 400, "Duration should be at least 15 minutes");
    service.duration = Number(req.body.duration);
  }
  await service.save();
  ok(res, service, "Service updated");
};

// Old bookings keep a copy of the price, so we only hide the service
exports.deleteService = async (req, res) => {
  const salon = await findMySalon(req);
  const service = salon && mongoose.isValidObjectId(req.params.id) ? await Service.findOne({ _id: req.params.id, salon: salon._id }) : null;
  if (!service) return fail(res, 404, "Service not found");
  service.status = "inactive";
  await service.save();
  ok(res, null, "Service removed");
};

// The owner uploads a photo for a service (form field "image")
exports.uploadServiceImage = async (req, res) => {
  const salon = await findMySalon(req);
  const service = salon && mongoose.isValidObjectId(req.params.id) ? await Service.findOne({ _id: req.params.id, salon: salon._id }) : null;
  if (!service) return fail(res, 404, "Service not found");
  if (!req.file) return fail(res, 400, "Please choose an image");
  service.image = "/uploads/" + req.file.filename;
  await service.save();
  ok(res, service, "Photo updated");
};

// The owner uploads the photo of a stylist (form field "image")
exports.uploadStylistPhoto = async (req, res) => {
  const salon = await findMySalon(req);
  const stylist = salon && mongoose.isValidObjectId(req.params.id) ? await Stylist.findOne({ _id: req.params.id, salon: salon._id }).populate("user") : null;
  if (!stylist) return fail(res, 404, "Stylist not found");
  if (!req.file) return fail(res, 400, "Please choose an image");
  stylist.user.photo = "/uploads/" + req.file.filename;
  await stylist.user.save();
  ok(res, stylist.user, "Photo updated");
};
