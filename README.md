# RYDEX – Vehicle Booking Website

A full-stack ride booking app (bike / auto / car / SUV), built with **Next.js 15, MongoDB, Leaflet maps and ZEGOCLOUD video KYC**.

## Video walkthroughs

The public `/tutorials` page embeds all four videos in the original series, in viewing order:

1. [Part 1: Vehicle booking, live maps and video KYC](https://www.youtube.com/watch?v=-SyETcbYFC4)
2. [Part 2: Vehicle booking continuation](https://www.youtube.com/watch?v=hMQdreOTHJ0)
3. [Part 3: Map tracking and video KYC](https://www.youtube.com/watch?v=buyWEYAe7Ck)
4. [Part 4: Map tracking and deployment](https://www.youtube.com/watch?v=2t4ccCcxExU)

The videos are hosted by their YouTube creator and played through YouTube embeds. The app's booking, KYC and deployment still require the environment variables listed below.

## Features

**Riders**
- Search pickup and drop (OpenStreetMap search), use current location, or click on the map
- Road route and upfront fare for every vehicle type
- Live tracking: watch the driver come to you and follow the trip on the map
- 4-digit OTP to start the ride, cancel, rate the driver, and ride history
- Optional online payment for completed rides through Razorpay Checkout; cash payment to the driver is also supported
- Signed-in riders can ask the AI assistant general questions about using RYDEX

**Drivers**
- Add vehicle and licence details
- **Video KYC**: join a live video call with an admin, who approves or rejects
- Go online/offline, see nearby requests for their vehicle type, accept
- Arrive → start with OTP → complete
- Shares live location from real GPS, or "Simulate drive" to demo tracking from a laptop

**Admin**
- Stats (riders, drivers, active rides, revenue)
- List of drivers waiting in the KYC call → join the video call, go through a checklist, approve/reject
- All drivers and all rides

## Tech

| Part | Used |
|---|---|
| Frontend + API | Next.js 15 (App Router), React 19, Tailwind CSS 4 |
| Database | MongoDB + Mongoose |
| Auth | JWT in an httpOnly cookie (`jose`), passwords hashed with `bcryptjs`, role-based middleware |
| Maps | Leaflet + OpenStreetMap tiles, Nominatim (search), OSRM (routing) — all free, no keys |
| Video KYC | ZEGOCLOUD UIKit Prebuilt; tokens are generated on the server so the secret never reaches the browser |
| Live tracking | Driver posts location every few seconds, rider's page polls every 3 s |

## Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in values
npm run dev
```

Open http://localhost:3000.

- With `MONGODB_URI` empty, a local MongoDB starts automatically and keeps its data in `.data/` (development only).
- To create the first admin, set `ADMIN_EMAIL` and `ADMIN_SETUP_TOKEN`, then register at `/register?role=admin` with that email and token. Keep the token private.

### Try the whole flow
1. Register a **driver** → add vehicle → *Start Video KYC*.
2. In another browser (or incognito), register at `/register?role=admin` with `ADMIN_EMAIL` and `ADMIN_SETUP_TOKEN` → Admin → *Join call* → tick the checklist → **Approve**.
3. Driver → go online.
4. In a third browser, register a **rider** → book a ride of the same vehicle type.
5. Driver accepts → *Simulate drive* moves the car on the rider's map → arrive → enter rider's OTP → complete.
6. Rider can pay online using Razorpay test mode, or settle the fare directly with the driver.

## Environment variables

| Name | Where to get it |
|---|---|
| `MONGODB_URI` | [MongoDB Atlas](https://www.mongodb.com/atlas) (free M0 cluster) → Connect → Drivers. In Network Access allow `0.0.0.0/0` for Vercel. |
| `JWT_SECRET` | Any long random string |
| `ADMIN_EMAIL` | The email that should become admin |
| `ADMIN_SETUP_TOKEN` | A private long random token required to register the admin email |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | [Razorpay Dashboard](https://dashboard.razorpay.com/app/website-app-settings/api-keys) → API Keys. Use test-mode keys locally; keep the secret server-side. |
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) → create an API key. Chat messages are sent to Gemini; the assistant cannot access ride/account records. Keep the key server-side. |
| `ZEGO_APP_ID`, `ZEGO_SERVER_SECRET` | [ZEGOCLOUD console](https://console.zegocloud.com) → create a project (Video Call / UIKit) → App ID and ServerSecret |

## Deploy on Vercel

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project** → import the repo.
3. Add the environment variables above (`MONGODB_URI` is **required** in production; Razorpay keys are required for online payments and `GEMINI_API_KEY` for AI chat).
4. Deploy. Camera access for Video KYC and GPS need HTTPS, which Vercel provides.

## Project structure

```
src/
  app/
    api/            REST endpoints (auth, bookings, driver, admin, payments, chat, quote, geocode, zego token)
    book/           rider: book a ride
    rides/[id]/     rider: live tracking
    driver/         driver dashboard + kyc
    admin/          admin dashboard + kyc review
  components/       MapView, PlaceSearch, KycCall, Navbar, StatusBadge, RideSupportChat
  lib/              db, auth, fare, maps (OSRM/Nominatim), zego token
  models/           User, Driver, Booking
  middleware.ts     role-based page protection
```
