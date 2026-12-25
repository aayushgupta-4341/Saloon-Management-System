const router = require("express").Router();
const catalog = require("../controllers/catalogController");
const { optionalAuth } = require("../middleware/auth");

router.get("/home", catalog.getHome);
router.get("/categories", catalog.getCategories);
router.get("/stylists", catalog.getStylists);
router.get("/stylists/:id", optionalAuth, catalog.getStylist);
router.get("/stylists/:id/reviews", catalog.getStylistReviews);
router.get("/services", catalog.getServices);
router.get("/salons", catalog.getSalons);
router.get("/salons/:id", catalog.getSalon);

module.exports = router;
