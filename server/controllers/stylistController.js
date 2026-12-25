const Stylist = require("../models/Stylist");
const { ok, fail } = require("../utils/response");
const { isValidDate, getIndiaNow } = require("../utils/helpers");

async function findMe(req, res) {
  const stylist = await Stylist.findOne({ user: req.user._id }).populate("branch", "name area city");
  if (!stylist) fail(res, 404, "Stylist profile not found");
  return stylist;
}

exports.getMe = async (req, res) => {
  const stylist = await findMe(req, res);
  if (stylist) ok(res, stylist);
};

exports.updateMe = async (req, res) => {
  const stylist = await findMe(req, res);
  if (!stylist) return;
  const { specialization, qualification, experience, languages } = req.body;
  if (!specialization || !specialization.trim()) return fail(res, 400, "Please enter the specialization");
  stylist.specialization = specialization.trim();
  stylist.qualification = qualification;
  stylist.experience = Number(experience) || 0;
  stylist.languages = String(languages || "").split(",").map((l) => l.trim()).filter(Boolean);
  await stylist.save();
  ok(res, stylist, "Profile saved");
};

// type = "gallery" or "certificate". The image comes from the upload middleware.
exports.addPhoto = async (req, res) => {
  const stylist = await findMe(req, res);
  if (!stylist) return;
  if (!req.file) return fail(res, 400, "Please choose an image");
  const path = "/uploads/" + req.file.filename;

  if (req.body.type === "certificate") {
    if (stylist.certifications.length >= 10) return fail(res, 400, "You can add up to 10 certificates");
    stylist.certifications.push({ title: req.body.title || "Certificate", image: path });
  } else {
    if (stylist.gallery.length >= 20) return fail(res, 400, "You can add up to 20 photos");
    stylist.gallery.push({ image: path, title: req.body.title || "" });
  }
  await stylist.save();
  ok(res, stylist, "Photo added", 201);
};

exports.removePhoto = async (req, res) => {
  const stylist = await findMe(req, res);
  if (!stylist) return;
  const index = Number(req.body.index);
  const list = req.body.type === "certificate" ? stylist.certifications : stylist.gallery;
  if (!Number.isInteger(index) || index < 0 || index >= list.length) return fail(res, 400, "Photo not found");
  list.splice(index, 1);
  await stylist.save();
  ok(res, stylist, "Photo removed");
};

exports.addOffDay = async (req, res) => {
  const stylist = await findMe(req, res);
  if (!stylist) return;
  const { date } = req.body;
  if (!isValidDate(date)) return fail(res, 400, "please enter the valid Date and Time");
  if (date < getIndiaNow().date) return fail(res, 400, "Please choose a date from today");
  if (!stylist.offDays.includes(date)) stylist.offDays.push(date);
  stylist.offDays.sort();
  await stylist.save();
  ok(res, stylist, "Day off added");
};

exports.removeOffDay = async (req, res) => {
  const stylist = await findMe(req, res);
  if (!stylist) return;
  stylist.offDays = stylist.offDays.filter((d) => d !== req.body.date);
  await stylist.save();
  ok(res, stylist, "Day off removed");
};
