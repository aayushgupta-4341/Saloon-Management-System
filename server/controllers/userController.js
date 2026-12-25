const User = require("../models/User");
const { ok, fail } = require("../utils/response");
const { checkProfile } = require("../utils/helpers");

exports.updateProfile = async (req, res) => {
  const { name, age, gender, location } = req.body;
  const problem = checkProfile({ name, age, gender });
  if (problem) return fail(res, 400, problem);
  if (!location || location.trim().length < 3 || location.trim().length > 100) {
    return fail(res, 400, "Location should have 3 to 100 characters");
  }

  req.user.name = name.trim();
  req.user.age = Number(age);
  req.user.gender = gender;
  req.user.location = location.trim();
  await req.user.save();
  ok(res, { user: req.user }, "You have successfully edited the profile");
};

exports.uploadPhoto = async (req, res) => {
  if (!req.file) return fail(res, 400, "Please choose an image");
  req.user.photo = "/uploads/" + req.file.filename;
  await req.user.save();
  ok(res, { user: req.user }, "Photo updated");
};
