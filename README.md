# FlashMart

A full-stack e-commerce and flash-sale platform: a real-time flash-sale engine with atomic no-oversell inventory, a full multi-category product catalog, a persistent cart, and real Razorpay payments — built with React, Express, MongoDB and Socket.IO.

**Live demo:** _add your deployed frontend/backend URLs here once deployed_

---

## What's in this repo

```
FlashSale/
├── Backend/     Express API, MongoDB models, Socket.IO, Razorpay, sale scheduler
├── Frontend/    React + Vite storefront
├── docker-compose.yml
└── CHANGES.md   Full changelog of everything fixed/added across development
```

Each folder has its own README with setup details specific to that half of the stack:

- [`Backend/README.md`](./Backend/README.md)
- [`Frontend/README.md`](./Frontend/README.md)

---

## Features

### Storefront & Catalog

- Multi-category product catalog — laptops, mobiles, clothing, shoes, books, audio, headphones, wearables, accessories
- Search and category filtering (`/shop`)
- Any product is clickable and directly purchasable, not just flash-sale items
- Dynamic, fully data-driven product rendering — images, pricing, discounts, ratings, reviews, inventory

### Persistent Cart

- Server-side cart, one per user — add items across any number of different products, no cap on distinct items
- Survives logout/login on any device, since it's stored in the database, not the browser
- Empties automatically only after a successful payment
- If a payment is cancelled or fails, the cart is untouched and automatically "full again" — no separate restore logic needed

### Real-Time Flash Sales

- Live countdown timer, real-time stock depletion bar, live buyer counter, purchase activity feed — all pushed over Socket.IO
- Atomic, race-safe stock reservation so concurrent buyers can never oversell a sale
- Per-user purchase quota per flash sale
- A scheduler job automatically:
  - Activates/ends sales exactly on schedule
  - Expires abandoned pending payments and releases their reserved stock
  - Continuously tops up the sale queue by scheduling new sales from the catalog, so sales keep rotating indefinitely as long as the server runs — not just through a fixed seed batch

### Payments

- Real Razorpay Checkout integration: order creation → checkout modal → signature verification → webhook confirmation
- A `mock` payment mode for local development with zero gateway setup
- Idempotency keys on every purchase endpoint, so retried requests are always safe

### Auth

- JWT-based registration/login, bcrypt password hashing
- Role-based admin routes for managing products and flash sales

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Socket.IO client |
| Backend | Node.js, Express, MongoDB (Mongoose), Socket.IO, JWT, Razorpay SDK, node-cron |
| Security & validation | express-validator, express-rate-limit, helmet, express-mongo-sanitize, bcrypt |
| Infra | Docker (backend image + Nginx-served frontend image), docker-compose |

---

## Quick Start (local, without Docker)

Requires Node.js 18+ and a MongoDB instance (local or Atlas).

```bash
# Backend
cd Backend
npm install
cp .env.example .env      # fill in MONGO_URI, JWT_SECRET, Razorpay keys, etc.
npm run seed                # seeds ~27 products across every category + demo users
npm run dev                  # http://localhost:3000

# Frontend, in a second terminal
cd Frontend
npm install
cp .env.example .env       # point VITE_API_URL / VITE_SOCKET_URL at the backend
npm run dev                  # http://localhost:5173
```

Full details, env var reference, and API route tables are in each subfolder's README.

## Quick Start (Docker)

```bash
docker compose up -d --build
docker compose exec backend npm run seed
```

- Frontend → `http://localhost:5173`
- Backend API → `http://localhost:3000/api`
- MongoDB → `mongodb://localhost:27017/flashmart` (persisted in a named volume)

Set `JWT_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` in a root-level `.env` file before running — `docker-compose.yml` reads them from there.

---

## Deployment Notes

This is set up to deploy as two independent services:

- **Backend** → any Node host that supports either the included `Dockerfile` or a plain `npm start` (e.g. Render). Needs a MongoDB connection (MongoDB Atlas recommended for managed hosting) and your production env vars set in the host's dashboard.
- **Frontend** → any static host that builds from `Frontend/` with `npm run build` → `dist/` (e.g. Netlify, Vercel). `VITE_API_URL` and `VITE_SOCKET_URL` are baked in at **build time**, so point them at your deployed backend URL *before* building, and add a SPA rewrite rule (`/* → /index.html`) so client-side routes don't 404 on refresh.

See `Backend/README.md` and `Frontend/README.md` for full env var tables and deployment specifics.

---

## Default Credentials (after seeding)

| Role | Email | Password |
|---|---|---|
| Admin | value of `ADMIN_EMAIL` in `.env` | value of `ADMIN_PASSWORD` in `.env` |
| Demo user | `rahul@example.com` | `Password@123` |

Change these before deploying anywhere public.

---

## Changelog

See [`CHANGES.md`](./CHANGES.md) for a full history of what was fixed and added across development — the payment integration fix, the multi-category catalog, the cart, and the self-sustaining sale rotation.

---

## Author

Aayush

Full-stack developer focused on scalable UI systems, real-time commerce architecture, and production-style application design.

