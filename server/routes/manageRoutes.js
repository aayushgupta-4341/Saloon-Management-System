const router = require("express").Router();
const owner = require("../controllers/ownerController");
const stylist = require("../controllers/stylistController");
const admin = require("../controllers/adminController");
const { protect, onlyRoles } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

// salon owner
router.get("/owner/salon", onlyRoles("owner"), owner.getMySalon);
router.post("/owner/salon", onlyRoles("owner"), owner.saveSalon);
router.post("/owner/salon/photos", onlyRoles("owner"), upload, owner.addSalonPhoto);
router.put("/owner/salon/photos/remove", onlyRoles("owner"), owner.removeSalonPhoto);
router.post("/owner/branches", onlyRoles("owner"), owner.addBranch);
router.put("/owner/branches/:id", onlyRoles("owner"), owner.updateBranch);
router.get("/owner/stylists", onlyRoles("owner"), owner.getMyStylists);
router.post("/owner/stylists", onlyRoles("owner"), owner.addStylist);
router.put("/owner/stylists/:id", onlyRoles("owner"), owner.updateStylist);
router.post("/owner/stylists/:id/photo", onlyRoles("owner"), upload, owner.uploadStylistPhoto);
router.post("/owner/services", onlyRoles("owner"), owner.addService);
router.put("/owner/services/:id", onlyRoles("owner"), owner.updateService);
router.post("/owner/services/:id/image", onlyRoles("owner"), upload, owner.uploadServiceImage);
router.delete("/owner/services/:id", onlyRoles("owner"), owner.deleteService);

// stylist (own profile)
router.get("/stylist/me", onlyRoles("stylist"), stylist.getMe);
router.put("/stylist/me", onlyRoles("stylist"), stylist.updateMe);
router.post("/stylist/me/photos", onlyRoles("stylist"), upload, stylist.addPhoto);
router.put("/stylist/me/photos/remove", onlyRoles("stylist"), stylist.removePhoto);
router.post("/stylist/me/off-days", onlyRoles("stylist"), stylist.addOffDay);
router.put("/stylist/me/off-days/remove", onlyRoles("stylist"), stylist.removeOffDay);

// admin
router.get("/admin/salons", onlyRoles("admin"), admin.getSalons);
router.put("/admin/salons/:id/status", onlyRoles("admin"), admin.setSalonStatus);
router.get("/admin/bookings", onlyRoles("admin"), admin.getBookings);
router.put("/admin/bookings/:id/status", onlyRoles("admin"), admin.setBookingStatus);
router.get("/admin/payments", onlyRoles("admin"), admin.getPayments);
router.get("/admin/users", onlyRoles("admin"), admin.getUsers);
router.put("/admin/users/:id/status", onlyRoles("admin"), admin.setUserStatus);
router.post("/admin/categories", onlyRoles("admin"), admin.addCategory);

module.exports = router;
