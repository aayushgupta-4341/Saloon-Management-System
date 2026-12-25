# API documentation

Base address `/api`. Every answer looks like `{ success, message, data }`. After login, send the token in the header `Authorization: Bearer <token>`.

| Method and path | Who | What it does |
| --- | --- | --- |
| GET /health | Anyone | Server check |
| POST /auth/send-otp | Anyone | `mobile` |
| POST /auth/verify-otp | Anyone | `mobile`, `otp`. Returns a token, or `signupToken` for new users |
| POST /auth/register | New user | `signupToken`, `name`, `age`, `gender`, `termsAccepted` |
| GET /auth/me | Logged in | Current user |
| PUT /users/profile | Logged in | `name`, `age`, `gender`, `location` |
| POST /users/photo | Logged in | Form field `image` (JPG, PNG, WEBP up to 2 MB) |
| GET /home | Anyone | Everything for the home page: statistics, top stylists, featured services, salons, recent reviews |
| GET /categories | Anyone | Main categories with sub categories |
| GET /stylists | Anyone | Filters `category`, `subs` (sub category ids), `q`, `city`, `language`, `country`, `salon`, `sort` (rating or experience) |
| GET /stylists/:id, GET /stylists/:id/reviews | Anyone | Details and reviews |
| GET /services | Anyone | `?stylist=id`, `?ids=a,b` or `?category=men` (all services of a main category, with photo, category and stylist) |
| GET /salons, GET /salons/:id | Anyone | Approved salons |
| GET /offers/first-service | Customer | Tells if the 30% first service offer is open |
| POST /stylists/:id/gallery/:itemId/like | Customer | Like or unlike a work photo |
| POST /appointments | Customer | `stylistId`, `serviceIds`, `date`, `time` |
| GET /appointments, GET /appointments/:id | Logged in | Own bookings (staff see the bookings they manage) |
| PUT /appointments/:id/accept, reject, reschedule, complete | Stylist, owner, admin | `reschedule` needs `date` and `time` |
| PUT /appointments/:id/confirm-reschedule, decline-reschedule, cancel | Customer | |
| GET, POST /appointments/:id/messages | Customer and staff of the booking | Chat |
| GET /payments/config | Logged in | Tells if real Razorpay is on |
| POST /payments/create-order | Customer | `appointmentId`, `type` (full, advance, remaining) |
| POST /payments/verify | Customer | Razorpay signature check |
| POST /payments/demo-pay, POST /payments/demo-fail | Customer | Only when Razorpay keys are not set (test payment: success or failed) |
| POST /payments/webhook | Razorpay | Signed webhook |
| GET /payments/history | Customer | |
| POST /reviews | Customer | `appointmentId`, `rating`, `comment` |
| GET /notifications, PUT /notifications/:id/read, PUT /notifications/read-all | Logged in | |
| GET /dashboard | Logged in | Statistics for the role |
| GET, POST /owner/salon, POST and PUT /owner/branches | Owner | Salon (`salonType`, `brands`) and branches (optional `latitude`, `longitude`) |
| POST /owner/salon/photos, PUT /owner/salon/photos/remove | Owner | Salon photos |
| GET, POST, PUT /owner/stylists | Owner | Stylists |
| POST, PUT, DELETE /owner/services | Owner | Services. `image` is an optional photo link |
| POST /owner/services/:id/image | Owner | Upload a service photo (form field `image`) |
| GET, PUT /stylist/me, POST /stylist/me/photos, PUT /stylist/me/photos/remove | Stylist | Profile, gallery and certificates |
| POST /stylist/me/off-days, PUT /stylist/me/off-days/remove | Stylist | Days off |
| GET /admin/salons, PUT /admin/salons/:id/status | Admin | approved or suspended |
| GET /admin/users, PUT /admin/users/:id/status | Admin | active or suspended |
| GET /admin/bookings (`?status=`), PUT /admin/bookings/:id/status | Admin | All bookings. Status change: REQUESTED to ACCEPTED, REJECTED or CANCELLED. RESCHEDULE_PROPOSED or ACCEPTED to CANCELLED. CONFIRMED to COMPLETED |
| GET /admin/payments | Admin | Payment overview with totals |
| POST /admin/categories | Admin | `name`, optional `parentId` |
