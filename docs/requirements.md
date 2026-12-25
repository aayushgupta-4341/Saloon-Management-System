# Requirements status

Source: saloon.pdf (80 pages). Pages 39 to 80 repeat clinic, patient and doctor tables that do not belong to a salon app. They were mapped (clinic = salon, branch = salon branch, patient = customer, doctor = stylist). Token number and symptoms were left out.

| PDF module | Pages | Status |
| --- | --- | --- |
| Home and category | 7-12 | Done: search, offer banner, category circles, voucher strip (real 30% first service offer), sub category cards with checkboxes, popular stylists |
| Stylist list and profile | 12-18 | Done: sort, search, city, language and country filters, tags, services, brands (shown as names, no logos), work photos with likes, certificates, reviews |
| Cart and service request | 18-24 | Done. Call opens the phone dialer with the branch number. Chat works after the request is sent (it needs a booking). The address shown is the salon branch |
| Phone authentication | 24-30 | Done with demo OTP. Real SMS (SMSMantra) not connected |
| Registration | 31-36 | Done with first name and last name. The Google, Facebook and Apple buttons are shown but do not log in |
| Reschedule | 36-45 | Done on the booking details page (Confirm, Decline, Call, Chat, distance) |
| Salon selection | 45-53 | Done: salon list with distance, salon details with chair photos, contact and location, accepted message with Proceed to pay |
| Payment | 54-62 | Done. Demo payment by default, Razorpay when keys are set (not tested with real keys) |
| Profile and orders | 62-72 | Done |
| Rating and review | 72-80 | Done |

The look was changed to a simple white and blue design, with a full width layout, a footer with company details, and photos for stylists, services and salons.

Admin dashboard (side menu with Overview, Users, Salons, Bookings, Payments, Categories) is also added. The admin cannot cancel a paid booking because the refund rule is not decided.

Added because the PDF has no screens for them: stylist requests page, salon owner pages, stylist settings, admin panel, dashboards, notifications.

## Assumptions (not in the PDF)

- Advance is 30% of the total.
- A booking needs at least 30 minutes notice, starts on a 15 minute mark and must fit the branch opening hours (Indian time).
- A stylist can set days off. Availability is not managed in more detail.
- A request goes to the stylist. The stylist, the salon owner or the admin can accept it.
- If the customer declines a proposed new time, the booking is cancelled.
- A time is blocked for others when a booking is accepted, not when it is only requested.
- The remaining amount is paid online after the service is completed.
- Paid bookings cannot be cancelled by the customer (refund rule is not decided).
- Prices are stored in rupees.
- The 30% first service offer is for customers who have no active or completed booking yet.
- Distance uses the location of the browser and the latitude and longitude of a branch (optional).

## Open questions for the mentor

1. Is the service only at the salon, or also at the customer's home (PDF page 19 shows "Change address")?
2. What are the cancellation and refund rules?
3. Is the advance really 30%?
4. The project is named Rent a Chair, but the PDF has no chair rental feature.

## Not done

Real SMS, Cloudinary (photos are saved on the server), live socket chat, refunds, working social login, brand logos.
