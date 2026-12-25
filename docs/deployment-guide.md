# Deployment guide (Vercel + Render + MongoDB Atlas)

Recommended for this MERN student project:
- **Frontend:** Vercel (React/Vite)
- **Backend:** Render (Node/Express)
- **Database:** MongoDB Atlas
- **Images:** direct external image URLs in `client/src/images.js`; use Cloudinary for user-uploaded images in production.

AWS is not necessary for the current project. It adds server, networking, storage and deployment configuration that you do not need yet.

## 1. Prepare MongoDB Atlas
1. Create a MongoDB Atlas account and a free cluster.
2. Create a database user and password.
3. In Network Access, allow Render to connect. For a college demo you can use `0.0.0.0/0`; use stronger network restrictions for production where practical.
4. Copy the application connection string and replace the username, password and database name.
5. Keep this connection string private. Never paste it into GitHub or frontend code.

## 2. Push the project to GitHub
1. Extract this ZIP.
2. Open the `saloon-major-project` folder in VS Code.
3. Check that `server/.env` is NOT present in the Git changes. `.env` is ignored by `.gitignore`.
4. Push the project to your GitHub repository (commands are in the main README).

## 3. Deploy the backend on Render
Create a **New > Web Service**, connect your GitHub repository:
- Root Directory: `server`
- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

Add these Environment Variables in Render (do not commit them):
- `MONGODB_URI` = your Atlas connection string
- `JWT_SECRET` = a long random secret (not the demo value)
- `CLIENT_URL` = your Vercel site URL, e.g. `https://your-project.vercel.app`
- `SHOW_DEMO_OTP` = `true` only for a college/demo deployment until a real SMS provider is integrated
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` = optional; leave unset for demo payments

Deploy, then test: `https://YOUR-RENDER-SERVICE.onrender.com/api/health`
Expected response includes `success: true`.

## 4. Deploy the frontend on Vercel
Import the same GitHub repository:
- Framework Preset: Vite
- Root Directory: `client`
- Build Command: `npm run build`
- Output Directory: `dist`

Add Environment Variable:
- `VITE_API_URL` = `https://YOUR-RENDER-SERVICE.onrender.com/api`

Deploy. Then update Render's `CLIENT_URL` with the exact deployed Vercel URL (no trailing slash), save and redeploy/restart the Render service.

The `client/vercel.json` file provides the SPA fallback so refreshing a nested React route does not return a 404.

## 5. External images
- Website/static image URLs: edit `client/src/images.js`.
- Demo database images (stylists, services and salon gallery): edit `server/seed.js`; changing these does not overwrite existing records automatically. Use a fresh test database or update the documents deliberately.
- Images uploaded by users currently go to `server/uploads`. Render's local filesystem is temporary on free instances. For persistent user uploads, integrate Cloudinary (or another object-storage service) before real production use.

Use direct image URLs from an image host. Do not use the URL of an image's webpage. A failed remote URL is shown as a fallback rather than crashing the page.

## 6. Final deployment checks
1. Open `/api/health` on Render.
2. Open the Vercel website and refresh a nested route such as `/stylists`.
3. Check browser DevTools > Network for failed API requests or image requests.
4. Test demo OTP login, each role, booking, accept/reject, payment demo and review.
5. Real SMS login and live Razorpay payments are not configured just by deploying; configure their provider credentials and verify separately.

### Important
A successful build/deploy does not guarantee every business workflow works. Verify the complete booking flow against your own Atlas test database before sharing the live link.
