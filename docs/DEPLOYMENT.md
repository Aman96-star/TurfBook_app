# Deployment guide

Stack: **MongoDB Atlas** (database) · **Render** (Express API) · **Vercel** (React client)

## 1. Database – MongoDB Atlas
1. Create a free cluster and a database user.
2. Network access → allow `0.0.0.0/0` (or Render's outbound IPs).
3. Copy the connection string → this is `MONGO_URI`.

## 2. API – Render (Web Service)
- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Environment variables:
  | Key | Value |
  |---|---|
  | `NODE_ENV` | `production` |
  | `MONGO_URI` | Atlas connection string |
  | `JWT_SECRET` | long random string |
  | `JWT_EXPIRES_IN` | `7d` |
  | `CLIENT_URL` | your Vercel URL (no trailing slash) |
  | `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | from the Razorpay dashboard (test keys are fine) |
- After the first deploy, open the Render shell and run `npm run seed:admin`.

> In production the mock-payment mode is disabled, so Razorpay keys are required.

## 3. Client – Vercel
- Root directory: `client`
- Framework preset: Vite
- Environment variable: `VITE_API_URL=https://<your-api>.onrender.com/api`
- `client/vercel.json` already rewrites all routes to `index.html` so React Router works on refresh.

## 4. Smoke test
1. `GET https://<api>/api/health` → `{ "status": "ok" }`
2. Register an owner → add a turf → register a customer → book and pay.
