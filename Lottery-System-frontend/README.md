# LotteryHub — Frontend

React + Vite SPA for the LotteryHub lottery platform.

> **Full setup instructions, environment variable reference, and payment testing guide are in the [root README](../README.md).**

---

## Quick Start

```bash
npm install
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev
```

App runs on **http://localhost:5173**

## Scripts

```bash
npm run dev      # development server with HMR
npm run build    # production build → dist/
npm run preview  # preview production build locally
npm run lint     # ESLint
```

## Stack

| Package           | Purpose                     |
|-------------------|-----------------------------|
| React 19          | UI framework                |
| Vite 8            | Build tool + dev server     |
| React Router v7   | Client-side routing         |
| Tailwind CSS v4   | Utility-first styling       |
| Recharts          | Dashboard charts            |
| Lucide React      | Icon library                |
| Axios             | HTTP client                 |

## Environment Variables

```env
VITE_API_URL=http://localhost:5000/api
```

## Pages

### User
| Route               | Page                    |
|---------------------|-------------------------|
| `/`                 | Home (hero + packages)  |
| `/login`            | OTP sign-in             |
| `/buy-tickets`      | Purchase tickets        |
| `/my-tickets`       | User's ticket list      |
| `/draw-results`     | Past draw results       |
| `/profile`          | Profile + wallet        |
| `/payment/success`  | Payment confirmation    |

### Admin (requires Admin role)
| Route                    | Page                    |
|--------------------------|-------------------------|
| `/admin/dashboard`       | KPI dashboard + charts  |
| `/admin/draws`           | Draw management         |
| `/admin/tickets`         | Ticket management       |
| `/admin/users`           | User management         |
| `/admin/reports`         | Analytics reports       |
| `/admin/settings`        | App settings            |

## Project Structure

```
src/
├── api/            # Axios instance config
├── components/     # Reusable components
│   ├── admin/      # Admin layout + dashboard widgets
│   ├── auth/       # OTP login form
│   ├── common/     # Loader, Toast
│   └── user/       # User header + layout
├── context/        # AuthContext, DrawContext, TicketContext
├── pages/
│   ├── admin/      # Admin pages
│   └── user/       # User pages
├── repository/     # Raw API call functions
├── routes/         # React Router configuration
├── services/       # Business logic layer over repository
└── utils/          # Helpers, validators, constants
```
