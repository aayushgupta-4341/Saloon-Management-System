const router = require("express").Router();
const booking = require("../controllers/appointmentController");
const payment = require("../controllers/paymentController");
const review = require("../controllers/reviewController");
const message = require("../controllers/messageController");
const notification = require("../controllers/notificationController");
const dashboard = require("../controllers/dashboardController");
const catalog = require("../controllers/catalogController");
const { protect, onlyRoles } = require("../middleware/auth");

const staff = onlyRoles("stylist", "owner", "admin");
const customer = onlyRoles("customer");

// Razorpay calls the webhook itself, so it has no login
router.post("/payments/webhook", payment.webhook);

router.use(protect);

// bookings
router.post("/appointments", customer, booking.createBooking);
router.get("/appointments", booking.getBookings);
router.get("/appointments/:id", booking.getBooking);
router.put("/appointments/:id/accept", staff, booking.acceptBooking);
router.put("/appointments/:id/reject", staff, booking.rejectBooking);
router.put("/appointments/:id/reschedule", staff, booking.proposeNewTime);
router.put("/appointments/:id/complete", staff, booking.completeBooking);
router.put("/appointments/:id/confirm-reschedule", customer, booking.confirmNewTime);
router.put("/appointments/:id/decline-reschedule", customer, booking.declineNewTime);
router.put("/appointments/:id/cancel", customer, booking.cancelBooking);

router.get("/offers/first-service", customer, booking.getFirstServiceOffer);

// chat
router.get("/appointments/:appointmentId/messages", message.getMessages);
router.post("/appointments/:appointmentId/messages", message.sendMessage);

// payments
router.get("/payments/config", payment.getConfig);
router.post("/payments/create-order", customer, payment.createOrder);
router.post("/payments/verify", customer, payment.verifyPayment);
router.post("/payments/demo-pay", customer, payment.demoPay);
router.post("/payments/demo-fail", customer, payment.demoFail);
router.get("/payments/history", customer, payment.getHistory);

router.post("/stylists/:id/gallery/:itemId/like", customer, catalog.toggleGalleryLike);

// reviews, notifications, dashboard
router.post("/reviews", customer, review.createReview);
router.get("/notifications", notification.getNotifications);
router.put("/notifications/read-all", notification.markAllRead);
router.put("/notifications/:id/read", notification.markRead);
router.get("/dashboard", dashboard.getDashboard);

module.exports = router;
