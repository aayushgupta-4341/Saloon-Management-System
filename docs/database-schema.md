# Database schema (MongoDB with Mongoose)

Prices are in rupees. A booking keeps the date as text (`2026-12-21`) and the time as minutes after midnight (10:30 = 630).

| Collection | Main fields |
| --- | --- |
| users | name, mobile (unique), age, gender, location, photo, role (customer, stylist, owner, admin), status (active, suspended) |
| otps | mobile (unique), otpHash, expiresAt, attempts, resendCount, lastSentAt |
| categories | name, slug (unique), parent (empty for main categories), status |
| salons | owner, name, description, phone, address, city, state, salonType (Unisex, Men, Women), brands, gallery (photos), status (pending, approved, suspended) |
| branches | salon, name, address, city, area, phone, openingTime, closingTime, panNumber, latitude, longitude, status |
| stylists | user, salon, branch, categories, qualification, specialization, experience, languages, country, certifications, gallery (image, title, likedBy), offDays, ratingAverage, ratingCount, status |
| services | salon, stylist, category, name, description, image, price, duration (minutes), status |
| appointments | customer, salon, branch, stylist, services (copy of name and price), date, startMinutes, endMinutes, totalAmount, discountAmount, advanceAmount, remainingAmount, status, paymentStatus, proposedDate, proposedStartMinutes |
| payments | customer, appointment, amount, type (full, advance, remaining), gateway (razorpay, demo), orderId (unique), paymentId, status (created, paid, failed, refund_pending) |
| reviews | customer, stylist, appointment (unique), rating, comment |
| messages | appointment, sender, text |
| notifications | user, title, message, isRead |

Booking status: REQUESTED, RESCHEDULE_PROPOSED, ACCEPTED, CONFIRMED (payment done), COMPLETED, REJECTED, CANCELLED.
Payment status of a booking: UNPAID, ADVANCE_PAID, PAID.

Changes from the first plan: stylist days off are saved inside the stylist (no separate availability collection), and an accepted booking blocks the time by a simple overlap check (no booking slots collection).
