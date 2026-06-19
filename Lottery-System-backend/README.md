# LotteryHub — Backend

Node.js + Express API for the LotteryHub lottery platform.

> **Full setup instructions, environment variable reference, API docs, and Chapa payment testing guide are in the [root README](../README.md).**

---

## Quick Start

```bash
npm install
cp .env.example .env   # fill in your values
npx nodemon server.js
```

Server runs on **http://localhost:5000**

## Health Check

```
GET /        → { "message": "Lottery API Running" }
GET /health  → { "status": "healthy", ... }
```

## API Base Routes

| Prefix           | Module        |
|------------------|---------------|
| `/api/auth`      | Authentication (OTP) |
| `/api/tickets`   | Ticket purchase & listing |
| `/api/draws`     | Draw management |
| `/api/payment`   | Chapa payments & webhook |
| `/api/user`      | User profile & wallet |
| `/api/admin`     | Admin-only stats & management |

## Key Dependencies

| Package           | Purpose                          |
|-------------------|----------------------------------|
| express           | HTTP server                      |
| mongoose          | MongoDB ODM                      |
| jsonwebtoken      | JWT auth                         |
| nodemailer        | OTP email delivery               |
| axios             | Chapa API calls                  |
| helmet            | Security headers                 |
| express-rate-limit| Rate limiting                    |
| winston           | Structured logging               |
| node-cron         | Scheduled jobs                   |
| redis             | OTP rate-limit caching           |

## Scripts

```bash
npx nodemon server.js   # development with auto-reload
node server.js          # production
```

## Logs

```
logs/combined.log   — all logs
logs/error.log      — errors only
```

Set `LOG_LEVEL=debug` in `.env` for verbose output.
