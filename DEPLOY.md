# Deploy
Pehle project GitHub par daalo (.env upload mat karna).

1. MongoDB Atlas: connection link lo, Network Access me 0.0.0.0/0 allow karo.
2. Render (backend): Root `server`, Build `npm install`, Start `npm start`.
   Env: MONGODB_URI, JWT_SECRET, CLIENT_URL (Vercel link), SHOW_DEMO_OTP=true
3. Vercel (website): Root `client`, Framework Vite, Env VITE_API_URL=https://<render-link>/api
4. Render me CLIENT_URL daal kar dobara deploy karo.

Note: SHOW_DEMO_OTP=true sirf demo ke liye hai (OTP screen par dikhta hai).
Render free par website se upload ki photos restart par delete ho jati hain.
