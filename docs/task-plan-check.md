# Task plan check (17 to 30 December)

This table compares the team task plan with the code. "Done" means it is in the project and tested. The pages are in `client/src/pages`, the APIs in `server/controllers`.

| Member | Task | Status | Where |
| --- | --- | --- | --- |
| Aayush G | Folder structure, common layout (top bar, footer), routes | Done | `client/src/App.jsx`, `components/Navbar.jsx`, `components/Footer.jsx` |
| | Phone login and OTP API (demo OTP) | Done | `Login.jsx`, `authController.js` |
| | Login protection | Done | `components/Protected.jsx`, `middleware/auth.js` |
| | Deployment, demo data | Guide and sample data ready. The real deployment must be done by the team | `docs/deployment-guide.md`, `server/seed.js` |
| Navya | Signup screen and API with validations | Done | `Register.jsx`, `authController.js` |
| | Profile view and edit | Done | `Profile.jsx`, `userController.js` |
| Razi Kazmi | Categories and sample data | Done | `models/Category.js`, `seed.js` |
| | Home (Men, Women, Children cards) | Done | `Home.jsx` |
| | Category screen: services with filter buttons for the sub categories, Book Now, stylists, and APIs | Done | `CategoryPage.jsx`, `catalogController.js` |
| | Connect category to stylist list | Done | `Stylists.jsx` (filter by sub categories) |
| | Mobile view | Done | bottom tabs, `styles.css` |
| Saranya | Stylist and service models, sample data | Done | `models/Stylist.js`, `models/Service.js` |
| | Stylist list screen and API | Done | `Stylists.jsx` |
| | Stylist detail: services, work photos, certificates | Done | `StylistDetail.jsx` |
| | Connect selected services to cart | Done | `App.jsx` cart state, `Cart.jsx` |
| Tushar | Booking model and status list | Done | `models/Appointment.js` |
| | Cart screen: services, address, date, time | Done | `Cart.jsx` |
| | Send request API, call button, basic chat box | Done. Chat opens after the request is sent, because a chat belongs to a booking | `appointmentController.js`, `Chat.jsx` |
| | Connect booking with accept and payment | Done | `appointmentController.js`, `paymentController.js` |
| Maverik / Yedu | Salon model, list and detail screens | Done | `Salons.jsx`, `SalonDetail.jsx` |
| | Stylist screen to accept or reschedule | Done | `Bookings.jsx` (Requests), `BookingCard.jsx` |
| | Request accepted screen | Done | `BookingDetail.jsx` |
| Prajwal | Payment model and API | Done | `models/Payment.js`, `paymentController.js` |
| | Pay Now / Pay Advance screens (test payment) | Done. Test payment window with Pay and failed payment buttons, real Razorpay when keys are set | `Pay.jsx` |
| | Order history: upcoming and completed | Done | `Profile.jsx`, `Bookings.jsx`, `Payments.jsx` |
| | Connect payment with booking status | Done (paid booking becomes CONFIRMED) | `paymentController.js` |
| Vikas | Review model and API | Done | `models/Review.js`, `reviewController.js` |
| | Customer reschedule confirm screen | Done | `BookingDetail.jsx`, `BookingCard.jsx` |
| | Rating and review screen | Done | `Review.jsx` |
| | Connect with stylist screen and order history | Done. Reviews show on the stylist page and in "My settings" of the stylist | `StylistDetail.jsx`, `StylistSettings.jsx` |
| Bindu | Admin dashboard UI and layout | Done | `AdminLayout.jsx`, `AdminOverview.jsx` |
| | User and salon management screens | Done | `AdminUsers.jsx`, `AdminSalons.jsx` |
| | Booking overview and status management | Done | `AdminBookings.jsx`, `adminController.js` |
| | Payment overview, categories | Done | `AdminPayments.jsx`, `AdminCategories.jsx` |
| | Responsive design | Done. The menu moves to the top on a phone | `styles.css` |

Tasks that are not code (report, PPT, demo video, viva, final deployment, daily updates, Git branches) are for the team. `README.md` and the `docs` folder can be used as material for the report.
