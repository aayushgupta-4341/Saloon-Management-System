const multer = require("multer");
const path = require("path");
const fs = require("fs");

const folder = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(folder)) fs.mkdirSync(folder);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, folder),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + "-" + Math.floor(Math.random() * 100000) + ext);
  },
});

function imageFilter(req, file, cb) {
  if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) return cb(null, true);
  const error = new Error("Only JPG, PNG or WEBP images are allowed");
  error.status = 400;
  cb(error);
}

// Only images, maximum 2 MB. The form field name must be "image".
module.exports = multer({ storage, fileFilter: imageFilter, limits: { fileSize: 2 * 1024 * 1024 } }).single("image");
