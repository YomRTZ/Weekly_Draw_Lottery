# LotteryHub — Full-Stack Lottery System

A full-stack weekly lottery platform built with **Node.js + Express** (backend) and **React + Vite** (frontend). Users buy tickets with wallet credits, weekly draws are run by admins, and winners are paid automatically. Payments are processed via **Chapa**.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Tech Stack](#tech-stack)
3. [Prerequisites](#prerequisites)
4. [Quick Start](#quick-start)
5. [Backend Setup](#backend-setup)
6. [Frontend Setup](#frontend-setup)
7. [Environment Variables Reference](#environment-variables-reference)
8. [API Overview](#api-overview)
9. [Chapa Payment Testing Guide](#chapa-payment-testing-guide)
10. [Draw Workflow](#draw-workflow)
11. [Admin Access](#admin-access)
12. [Troubleshooting](#troubleshooting)

---

## Project Structure

```
Lottery/
├── Lottery-System-backend/     # Node.js + Express API
│   ├── src/
│   │   ├── config/             # DB, CORS, Redis config
│   │   ├── middleware/         # Auth, rate limiting, security
│   │   ├── models/             # Mongoose models
│   │   ├── modules/            # Feature modules (auth, draw, ticket, payment…)
│   │   ├── services/           # OTP service
│   │   └── utils/              # Helpers (OTP, token, email)
│   ├── logs/                   # Winston log files
│   ├── server.js               # Entry point
│   └── .env                    # Environment variables
│
└── Lottery-System-frontend/    # React + Vite SPA
    ├── src/
    │   ├── components/         # Reusable UI components
    │   ├── pages/              # Page components (user + admin)
    │   ├── context/            # React context (Auth, Draw, Ticket)
    │   ├── services/           # API service layer
    │   ├── repository/         # Raw API calls
    │   └── routes/             # React Router config
    └── .env                    # Frontend env vars
```

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Backend    | Node.js 18+, Express 5, Mongoose, JWT, Nodemailer |
| Database   | MongoDB 6+ (with replica set for transactions)  |
| Cache      | Redis (optional — used for OTP rate limiting)   |
| Payments   | Chapa (Ethiopian payment gateway)               |
| Frontend   | React 19, Vite 8, Tailwind CSS v4, Recharts     |
| Auth       | Passwordless OTP via Email                      |

---

## Prerequisites

Make sure you have these installed before starting:

- **Node.js** v18 or higher — https://nodejs.org
- **MongoDB** v6+ running locally or a MongoDB Atlas URI
  - Local setup requires a **replica set** (needed for transactions)
- **Redis**  — https://redis.io
- **ngrok** (for Chapa webhook testing locally) — https://ngrok.com
- **Git**

### MongoDB Replica Set (Local)

The backend uses MongoDB transactions, which require a replica set. To start one locally:

```bash
# Start MongoDB as a replica set
mongod --replSet rs0 --dbpath /your/data/path --port 27017

# In a new terminal, initialize it (only once)
mongosh
> rs.initiate()
```

---

## Quick Start

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd Lottery

# 2. Start backend
cd Lottery-System-backend
npm install
cp .env.example .env        # fill in your values (see section below)
npm run dev

# 3. Start frontend (new terminal)
cd Lottery-System-frontend
npm install
cp .env.example .env        # fill in your values
npm run dev
```

Frontend runs at: **http://localhost:5173**  
Backend runs at:  **http://localhost:5000**

---

## Backend Setup

### 1. Install dependencies

```bash
cd Lottery-System-backend
npm install
```

### 2. Create `.env`

Copy the template below and fill in your values:

```env
# ── Database ──────────────────────────────────────────────
# Use replica set URI for transaction support
MONGO_URI=mongodb://127.0.0.1:27017/lottery_db?retryWrites=false&replicaSet=rs0

# ── Server ────────────────────────────────────────────────
PORT=5000
NODE_ENV=development

# ── Auth ──────────────────────────────────────────────────
JWT_SECRET=your_very_long_random_secret_here

# ── Admin ─────────────────────────────────────────────────
# First login with this email automatically creates an Admin account
SUPER_ADMIN_EMAIL=admin@yourdomain.com

# ── Email (OTP delivery) ──────────────────────────────────
# Use a Gmail account with App Password enabled
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password

# ── Chapa Payments ────────────────────────────────────────
CHAPA_SECRET=CHASECK_TEST-xxxxxxxxxxxxxxxxxxxxxxxxxxxx
CHAPA_CALLBACK_URL=https://your-ngrok-url.ngrok-free.app
CHAPA_WEBHOOK_SECRET_HASH=your_webhook_secret_hash

# ── Frontend URL ──────────────────────────────────────────
FRONTEND_URL=http://localhost:5173

# ── CORS ──────────────────────────────────────────────────
CORS_ORIGIN=http://localhost:5173

# ── Redis (optional) ──────────────────────────────────────
REDIS_URL=redis://localhost:6379
REDIS_PASSWORD=

# ── Rate Limiting ─────────────────────────────────────────
RATE_LIMIT_WINDOW_MS=3600000
RATE_LIMIT_MAX_REQUESTS=100
OTP_MAX_ATTEMPTS=5
OTP_LOCKOUT_MINUTES=15

# ── Logging ───────────────────────────────────────────────
LOG_LEVEL=info
```

### 3. Start the server

```bash
# Development (auto-reload)
npx nodemon server.js

# Production
node server.js
```

### 4. Verify it's running

```
GET http://localhost:5000/
→ { "success": true, "message": "Lottery API Running" }

GET http://localhost:5000/health
→ { "status": "healthy", ... }
```

---

## Frontend Setup

### 1. Install dependencies

```bash
cd Lottery-System-frontend
npm install
```

### 2. Create `.env`

```env
VITE_API_URL=http://localhost:5000/api
```

### 3. Start the dev server

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

### 4. Build for production

```bash
npm run build
npm run preview   # preview the production build locally
```

---

## Environment Variables Reference

### Backend

| Variable                  | Required | Description                                              |
|---------------------------|----------|----------------------------------------------------------|
| `MONGO_URI`               |         | MongoDB connection string (replica set for transactions) |
| `PORT`                    |        | Server port (default: 5000)                             |
| `JWT_SECRET`              |         | Secret for signing JWT tokens (min 32 chars)            |
| `SUPER_ADMIN_EMAIL`       |         | First login with this email becomes Admin               |
| `EMAIL_USER`              |         | Gmail address for sending OTP codes                     |
| `EMAIL_PASS`              |       | Gmail App Password (not your regular password)          |
| `CHAPA_SECRET`            |      | Chapa secret key (`CHASECK_TEST-...` for test mode)     |
| `CHAPA_CALLBACK_URL`      |      | Public URL for Chapa webhook (use ngrok locally)        |
| `CHAPA_WEBHOOK_SECRET_HASH` |     | Webhook verification hash from Chapa dashboard          |
| `FRONTEND_URL`            |        | Frontend base URL for payment return redirects          |
| `CORS_ORIGIN`             |        | Allowed CORS origin                                     |
| `REDIS_URL`               |       | Redis URL (falls back gracefully if not set)            |
| `RATE_LIMIT_MAX_REQUESTS` |       | Max requests per window (default: 100)                  |
| `OTP_MAX_ATTEMPTS`        |        | Max OTP attempts before lockout (default: 5)            |

### Frontend

| Variable        | Required | Description                       |
|-----------------|----------|-----------------------------------|
| `VITE_API_URL`  | ✅        | Backend API base URL              |

---

## API Overview

All API routes are prefixed with `/api`.

### Auth — `/api/auth`

| Method | Route           | Auth | Description                  |
|--------|-----------------|------|------------------------------|
| POST   | `/send-otp`     | —    | Send OTP to email            |
| POST   | `/verify-otp`   | —    | Verify OTP, receive JWT      |
| POST   | `/resend-otp`   | —    | Resend OTP code              |
| POST   | `/logout`       |      | Invalidate token             |
| POST   | `/refresh-token`|      | Refresh JWT                  |
| GET    | `/profile`      |      | Get current user profile     |

### Tickets — `/api/tickets`

| Method | Route       | Auth  | Description             |
|--------|-------------|-------|-------------------------|
| POST   | `/buy`      |       | Purchase tickets        |
| GET    | `/my`       |       | Get user's own tickets  |
| GET    | `/stats`    | Admin | Get ticket statistics   |

### Draws — `/api/draws`

| Method | Route          | Auth  | Description              |
|--------|----------------|-------|--------------------------|
| GET    | `/current`     |       | Get active draw          |
| GET    | `/history`     |       | Get past draws           |
| POST   | `/create`      | Admin | Create a new draw        |
| POST   | `/:id/trigger` | Admin | Run the draw & pick winners |

### Payment — `/api/payment`

| Method | Route           | Auth | Description                            |
|--------|-----------------|------|----------------------------------------|
| POST   | `/create`       |      | Initialise Chapa payment, get checkout URL |
| POST   | `/webhook`      | —    | Chapa webhook (called by Chapa servers)|
| GET    | `/verify/:txRef`|      | Verify payment status after redirect   |
| GET    | `/history`      |      | User's payment history                 |

### User — `/api/user`

| Method | Route            | Auth | Description               |
|--------|------------------|------|---------------------------|
| GET    | `/profile`       |      | Get profile               |
| PUT    | `/profile`       |      | Update profile            |
| GET    | `/wallet-balance`|      | Get wallet balance        |

### Admin — `/api/admin`

| Method | Route           | Auth  | Description             |
|--------|-----------------|-------|-------------------------|
| GET    | `/stats`        | Admin | Platform KPI statistics |
| GET    | `/users`        | Admin | List all users          |
| PUT    | `/users/:id/status` | Admin | Update user status  |
| DELETE | `/users/:id`    | Admin | Delete user             |

---

## Chapa Payment Testing Guide

### Test Credentials

Use these credentials when Chapa redirects you to its checkout page. **No real money is charged.**

```
Secret Key:  CHASECK_TEST-dWxNwOXxVZgxSQkhlJfGjApi3D5bojTB
```

#### Test Card (Visa)

| Field          | Value                  |
|----------------|------------------------|
| Card Number    | `4200000000000000`     |
| Expiry         | Any future date        |
| CVV            | Any 3 digits           |
| Cardholder Name| Any name               |

#### Test Telebirr / Mobile Money

| Field       | Value           |
|-------------|-----------------|
| Phone       | `0911111111`    |
| OTP / PIN   | `123456`        |

#### Test Bank Transfer

Use **Chapa Test Bank** on the checkout page. Any credentials are accepted.

---

### Step-by-Step Payment Testing

#### Step 1 — Expose backend with ngrok

Chapa must be able to reach your webhook. Start ngrok:

```bash
ngrok http 5000
```

Copy the **Forwarding URL** (e.g. `https://abc123.ngrok-free.app`) and set it in `.env`:

```env
CHAPA_CALLBACK_URL=https://abc123.ngrok-free.app
```

Restart the backend after changing `.env`.

#### Step 2 — Register / Sign in

1. Open **http://localhost:5173**
2. Click **Sign In**
3. Enter your email address and click **Send code**
4. Check your inbox for the 6-digit OTP and enter it
5. You'll be redirected to the home page

> **Admin access:** Sign in with the email set in `SUPER_ADMIN_EMAIL`. You'll automatically land on `/admin/dashboard`.

#### Step 3 — Add funds to your wallet

1. Go to **Profile** page (top-right avatar)
2. Click **Add Funds**
3. Enter an amount (e.g. `500`) and click **Add Funds**
4. You'll be redirected to **Chapa's checkout page**
5. Select a payment method and use the test credentials above
6. After completing payment, Chapa redirects you to `/payment/success?tx_ref=...`
7. The app verifies the transaction and credits your wallet

#### Step 4 — Webhook flow (automatic)

When Chapa processes the payment it also calls your webhook:

```
POST https://your-ngrok-url.ngrok-free.app/api/payment/webhook
```

The backend verifies the `X-Chapa-Signature` header against `CHAPA_WEBHOOK_SECRET_HASH`, then credits the wallet atomically. This is the primary credit mechanism — the verify endpoint on redirect is a fallback.

#### Step 5 — Buy tickets

1. Go to **Buy Tickets**
2. Select a package (Starter / Popular / Premium / Mega)
3. Adjust quantity and click **Purchase Tickets**
4. Tickets are immediately issued and visible in **My Tickets**

#### Step 6 — Run a draw (Admin)

1. Sign in as admin
2. Navigate to **Admin → Draw Management**
3. Click **Create Draw** (only if no active draw exists)
4. Once users have bought tickets, click **Run Draw**
5. The system randomly selects winning tickets and credits winners

#### Step 7 — Verify results

- Users can see won/lost status in **My Tickets**
- Past draws appear in **Draw Results**
- Winners' wallets are credited automatically

---

### Payment Flow Diagram

```
User clicks "Add Funds"
        ↓
Backend creates Payment record (PENDING)
        ↓
Backend calls Chapa API → gets checkout_url
        ↓
User is redirected to Chapa checkout
        ↓
User completes payment on Chapa
        ↓
Chapa sends webhook → POST /api/payment/webhook
        ↓
Backend verifies signature → credits wallet (SUCCESS)
        ↓
Chapa redirects user → /payment/success?tx_ref=...
        ↓
Frontend calls GET /api/payment/verify/:txRef
        ↓
Backend checks status → returns balance
        ↓
User sees updated wallet balance ✓
```

---

## Draw Workflow

```
Admin creates draw (status: ACTIVE)
        ↓
Users buy tickets (deducted from wallet)
        ↓
Admin clicks "Run Draw"
        ↓
System randomly picks winning ticket numbers
        ↓
Prize pool split among winners
        ↓
Winners' wallets credited automatically
        ↓
Draw status → COMPLETED
        ↓
Results visible in Draw Results page
```

**Rules:**
- Only one ACTIVE draw can exist at a time
- Prize pool = total ticket revenue for that draw
- All ticket purchases are final (no refunds)

---

## Admin Access

The first user to sign in with the email matching `SUPER_ADMIN_EMAIL` is automatically assigned the `Admin` role.

**Admin capabilities:**
- View real-time KPI dashboard
- Create and run weekly draws
- Manage all users (view, suspend, activate, delete)
- View all tickets across all users
- Access revenue reports and charts
- Configure application settings

To access the admin panel: sign in with the super admin email, then navigate to **http://localhost:5173/admin/dashboard**.

---

## Troubleshooting

### MongoDB connection fails

```
Error: connect ECONNREFUSED 127.0.0.1:27017
```

Make sure MongoDB is running with replica set support:
```bash
mongod --replSet rs0 --port 27017
# Then in mongosh: rs.initiate()
```

### OTP email not received

- Confirm `EMAIL_USER` and `EMAIL_PASS` are correct in `.env`
- `EMAIL_PASS` must be a **Gmail App Password**, not your regular password
- Enable App Passwords: Google Account → Security → 2-Step Verification → App passwords
- Check your spam folder

### Chapa webhook not received

- Make sure ngrok is running and `CHAPA_CALLBACK_URL` matches the ngrok URL
- Restart the backend after updating the URL
- Check `logs/combined.log` for webhook errors

### Payment success page shows error

- The `tx_ref` must be in the redirect URL query string
- Ensure `FRONTEND_URL` in `.env` exactly matches `http://localhost:5173` (no trailing slash)
- Check browser console and backend logs for the exact error

### Redis connection error

Redis is optional. If you don't have Redis running, the app will log a warning but continue to function. To disable Redis entirely, leave `REDIS_URL` blank.

### Rate limit hit during development

OTP endpoints are rate-limited. If you hit the limit during testing:
- Wait for the window to expire (default: 1 hour), or
- Temporarily increase `RATE_LIMIT_MAX_REQUESTS` in `.env`

---

## Logs

Backend logs are written to:

```
Lottery-System-backend/logs/combined.log   # All logs
Lottery-System-backend/logs/error.log      # Errors only
```

Set `LOG_LEVEL=debug` in `.env` for verbose output during development.
