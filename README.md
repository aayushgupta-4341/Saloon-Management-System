# Saloon Booking (Major Project)

A saloon and stylist booking website made with the MERN stack (MongoDB, Express, React, Node.js).

A customer chooses a category, picks a stylist, selects services, sends a booking request and pays. The stylist (or salon owner) accepts, rejects or proposes a new time. After the service the customer rates the stylist. Salon owners manage their salon, and the admin approves salons.

GitHub: https://github.com/aayushgupta-4341/Saloon-Major-Project

## Push to GitHub

Open a terminal in the project root (`saloon-major-project`) and run:

```bash
git init
git add .
git status
```

Before committing, confirm `server/.env` is NOT listed. Then:

```bash
git commit -m "Initial salon booking project"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your actual GitHub repository URL. If Git is already initialized or a remote already exists, do not repeat `git init` / `git remote add`; check with `git status` and `git remote -v` first.

## How to run (only a MongoDB link is needed)

1. Install **Node.js 22.12 or newer** (https://nodejs.org).
2. Create a free database on **MongoDB Atlas** and copy the connection link (steps are in `docs/deployment-guide.md`).
3. Open this folder in VS Code, then open `server/.env` and paste your link:

        MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/saloon?retryWrites=true&w=majority

4. Open the VS Code terminal in the main folder and run:

        npm install
        npm run dev

   The first command installs everything for the server and the client (it takes a few minutes).
   `npm run dev` starts the server (port 5000) and the website (port 5173) together.
5. Open http://localhost:5173

On the first start the server fills an empty database with sample salons, stylists and services.

### Test logins

The OTP is shown on the login screen (demo mode). Any new mobile number becomes a customer.

| Role | Mobile |
| --- | --- |
| Admin | 9000000000 |
| Salon owners | 9000000001 (Bounce Stylist League, Bangalore), 9000000003 (Royal Crown, Mumbai), 9000000004 (Glow & Grace, Thane), 9000000002 (salon waiting for approval) |
| Stylists | 9000000011 Pragathi, 9000000012 Adam, 9000000013 Abdulla, 9000000014 Henna, 9000000015 Rohan Mehta, 9000000016 Imran Qureshi, 9000000017 Aarav Kapoor, 9000000018 Priya Nair, 9000000019 Sneha Patil, 9000000020 Meera Joshi, 9000000021 Anjali Verma |
| Customer | any other 10 digit number starting with 6, 7, 8 or 9 |

### Try the full flow

1. As a new customer: Home, tap Men, choose Hair care, Continue, open a stylist, tick services, choose a date and time, send the request. You get 30% off your first service.
2. Log in as the stylist (for example 9000000012), open Requests and accept it.
3. Log in as the customer again, open My orders, pay (demo payment).
4. As the stylist, mark it completed. As the customer, pay the remaining amount (if you paid an advance) and rate the stylist.

## Features

- OTP login (6 boxes, timer, resend) and signup (first name, last name, age, gender), four roles (customer, stylist, salon owner, admin)
- Simple white and blue design. The page uses the full width of the window and is responsive for computer, tablet and phone (top menu on a computer, menu button on a tablet, bottom tabs on a phone)
- Top bar: website name at the start, menu in the middle, login at the end. Footer with company details, links and copyright. About, Contact, Privacy and Terms pages
- Demo data: 11 stylists in 3 salons (Bangalore, Mumbai, Thane) with photos, the services they provide, and a photo for every service
- Home page: banner, Men, Women and Children cards (click one to see its services with filter buttons and a Book Now button), popular services, team of stylists, salons with photos, a picture strip, how it works and real customer reviews
- Home with offer banner, category circles, voucher strip and popular stylists. Sub category cards with photos
- Stylist list with filters (sort, city, language, country) and tags. Stylist page with services, brands, work photos with likes, certificates, reviews
- Salons with distance (if you allow your location), salon photos, contact and location
- 30% off on the first service
- Booking request with date and time, checks for salon timings, days off and double booking
- Accept, reject, propose new time, confirm or decline new time, cancel, complete
- Booking details page with the accepted message and Proceed to pay
- Payment: Pay Now or Pay Advance (30%), remaining amount after the service, payment history. Without Razorpay keys a test payment window opens with a Pay button and a "Simulate a failed payment" button. With Razorpay keys the real Razorpay window opens
- Reviews and ratings, notifications, chat between customer and stylist
- Profile with photo upload and order history, inbox, dashboards for every role
- Salon owner: salon (type, brands, photos), branches (with map location), stylists and services. Stylist: profile, photos, certificates, days off. Admin dashboard with a side menu: overview, users (search and filter), salons (approve or suspend), bookings (filter and change status), payments overview, categories

Full list of who builds what and where it is in the code: `docs/task-plan-check.md`.

## Folders

    server/   backend (models, controllers, routes, middleware, utils, tests)
    client/   frontend (pages, components, api.js, styles.css)
    docs/     requirements, database, API and deployment notes

## Tests

With the server running (`npm run dev`), run `npm run test:api` in the main folder. It checks the whole API (about 110 checks). It adds test bookings, so use a practice database.

## Git rules

- Branches: `main` (final) and `dev`. Make your work in `feature/<name>` and open a Pull Request into `dev`.
- Never commit `.env` files. They are already in `.gitignore`.

## Add photos of stylists

- **Owner:** log in as the salon owner, open Stylists, and use "Change photo" on the card of a stylist. "Rename" changes the name. When you add a new stylist you can also paste a photo link.
- **Stylist:** log in as the stylist, open Account, and click the camera icon on the picture.
- **Demo data:** in `server/seed.js` change the `name` and `photo` of a person, then run `npm run seed` in the `server` folder (this deletes all data of that database and loads the demo data again).

## Change the company details and pictures

- Company name, address, phone, email and social links: `client/src/siteInfo.js`
- Pictures of the website: `client/src/images.js` (paste any image link)
- Pictures of the demo stylists, services and salons: `server/seed.js`. After changing it run `npm run seed` in the `server` folder to load the data again

## Things to know

- Real SMS (SMSMantra) is not connected. The OTP is shown on the login screen and printed in the server terminal. Set `SHOW_DEMO_OTP=false` once a real SMS service is added.
- Photos are saved in `server/uploads`. Free hosting services delete these files when they restart. Use Cloudinary for a real launch.
- The pictures are free Unsplash photos linked from the internet (see `client/src/images.js` and `server/seed.js`). If a picture does not load, a coloured box with an icon is shown. Paste your own links there to change them.
- The Google, Facebook and Apple buttons on the signup screen are only for the design. They show a message and do not log in.
- The login token is kept in the browser (localStorage).
- Chat and notifications refresh every few seconds (no live socket connection).
- See `docs/requirements.md` for the assumptions and the open questions.

## Managing images

Saari photos `client/public/images/` me hain. Kaunsi file kahan dikhti hai: `IMAGES_GUIDE.md`.
