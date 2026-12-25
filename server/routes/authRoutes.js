const router = require("express").Router();
const auth = require("../controllers/authController");
const user = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.post("/auth/send-otp", auth.sendOtp);
router.post("/auth/verify-otp", auth.verifyOtp);
router.post("/auth/register", auth.register);
router.get("/auth/me", protect, auth.me);

router.put("/users/profile", protect, user.updateProfile);
router.post("/users/photo", protect, upload, user.uploadPhoto);

module.exports = router;
