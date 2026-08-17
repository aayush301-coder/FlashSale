# FlashMart Backend

Express + MongoDB + Socket.IO API powering FlashMart: auth, a multi-category product catalog, flash sales with atomic (no-oversell) inventory, a persistent per-user cart, orders, and payments (mock or real Razorpay) — plus real-time stock/activity/buyer broadcasts and a self-sustaining sale scheduler.

---

## Features

- **Auth** — JWT registration/login, bcrypt password hashing, role-based (`user`/`admin`) route protection
- **Catalog** — multi-category products (laptops, mobiles, clothing, shoes, books, audio, headphones, wearables, accessories) with search, category filtering, and pagination
- **Flash sales** — atomic, race-safe stock reservation so concurrent buyers can never oversell; per-user purchase quotas; full lifecycle management (`scheduled` → `active` → `ended`)
- **Cart** — one persistent document per user; add/update/remove items across unlimited distinct products; atomic multi-item stock reservation on checkout; cleared only on successful payment
- **Orders** — unified order model covering three purchase types (`flash`, `direct`, `cart`) with idempotency-key protection against duplicate submissions
- **Payments** — real Razorpay Checkout (order creation, signature verification, webhook confirmation) or a `mock` mode for zero-setup local development
- **Real-time** — Socket.IO broadcasts for stock updates, purchase activity feed, live buyer counts, and sale status changes
- **Self-sustaining sale rotation** — a scheduler continuously re-populates the flash sale queue from the catalog so sales never run out, for as long as the server is up
- **Hardening** — helmet, express-mongo-sanitize, express-rate-limit (separate limiters for auth and purchase routes), express-validator on every mutating route

---

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- Socket.IO — real-time stock updates, live activity feed, buyer counts, sale lifecycle events
- JWT authentication, bcrypt password hashing
- express-validator, express-rate-limit, helmet, express-mongo-sanitize
- node-cron — sale lifecycle transitions, abandoned-payment cleanup, automatic sale queue replenishment
- Razorpay SDK (optional — `mock` payment mode works out of the box with no gateway keys)

---

## 1. Setup

```bash
cd Backend
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on (default `3000`) |
| `MONGO_URI` | MongoDB connection string — local (`mongodb://127.0.0.1:27017/flashmart`) or Atlas |
| `JWT_SECRET` | Any long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `CLIENT_URL` | Frontend origin, used for CORS and Socket.IO (default `http://localhost:5173`) |
| `PAYMENT_MODE` | `mock` to test the full purchase flow instantly with no gateway setup, or `razorpay` for real Checkout |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Required when `PAYMENT_MODE=razorpay` |
| `RAZORPAY_WEBHOOK_SECRET` | Used to verify incoming Razorpay webhook signatures |
| `PENDING_ORDER_TIMEOUT_MINUTES` | How long a `pending` Razorpay order is held before its stock reservation is automatically released |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials for the admin account created by the seed script |

## 2. Seed Demo Data

```bash
npm run seed
```

Creates an admin user, a demo user, ~27 products spread across `laptops`, `mobiles`, `clothing`, `shoes`, `books`, `audio`, `headphones`, `wearables` and `accessories`, one live flash sale, and several upcoming ones. Prints all credentials and the live sale id to the console.

```bash
npm run seed:destroy   # wipes every collection
```

## 3. Run

```bash
npm run dev     # nodemon, auto-restart
npm start       # plain node
```

Server starts on `http://localhost:3000` (health check at `/api/health`).

---

## How the Sale Scheduler Works

`src/jobs/saleScheduler.js` runs three cron jobs:

- **Every 5s** — flips `scheduled` sales to `active` once `startsAt` passes, and `active` sales to `ended` once `endsAt` passes, broadcasting the change over Socket.IO
- **Every 30s** — expires any `pending` Razorpay order older than `PENDING_ORDER_TIMEOUT_MINUTES` and releases its reserved stock (works uniformly for flash, direct, and cart orders via a shared fulfillment util)
- **Every 2 minutes** — tops the queue of `scheduled`/`active` flash sales back up to 3, auto-picking catalog products that aren't currently on sale and scheduling new sale windows back-to-back. This means sales keep rotating through the catalog indefinitely as long as the server is running, not just through the initial seed batch

---

## API Overview

All responses are shaped `{ success, message, data }`. Protected routes require `Authorization: Bearer <token>`.

### Auth — `/api/auth`

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/register` | – | Create an account |
| POST | `/login` | – | Log in, returns a JWT |
| GET | `/me` | user | Current user |

### Products — `/api/products`

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/` | – | List products — supports `?search=`, `?category=`, `?page=`, `?limit=` |
| GET | `/meta/categories` | – | Distinct list of active categories |
| GET | `/:id` | – | Single product |
| POST | `/` | admin | Create a product |
| PUT | `/:id` | admin | Update a product |
| DELETE | `/:id` | admin | Deactivate a product |

### Flash Sales — `/api/sales`

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/active` | – | Current live sale (falls back to nearest upcoming) |
| GET | `/upcoming` | – | Upcoming scheduled sales |
| GET | `/:id` | – | Single sale |
| GET | `/:id/status` | – | Live stock/status snapshot |
| GET | `/:id/activity` | – | Recent purchase activity feed |
| GET | `/admin/all` | admin | All sales, any status |
| POST | `/` | admin | Create a flash sale |
| PUT | `/:id` | admin | Update a flash sale |
| DELETE | `/:id` | admin | Cancel a flash sale |

### Cart — `/api/cart` (all routes require auth)

| Method | Route | Description |
|---|---|---|
| GET | `/` | Get the current user's cart |
| POST | `/items` | Add an item — `{ productId, quantity }` (increments if already in the cart) |
| PATCH | `/items/:productId` | Set an item's quantity — `{ quantity }` |
| DELETE | `/items/:productId` | Remove an item |
| DELETE | `/` | Clear the cart |
| POST | `/checkout` | Buy everything in the cart as one order — `{ idempotencyKey? }` |

The cart is a single MongoDB document per user, so it survives logout/login on any device. It's only cleared once the resulting order is actually paid — a cancelled or failed checkout leaves it untouched, so it's automatically "full again" with no separate restore step.

### Orders — `/api/orders` (all routes require auth)

| Method | Route | Description |
|---|---|---|
| POST | `/` | Buy a flash-sale item — `{ flashSaleId, quantity?, idempotencyKey? }` |
| POST | `/product` | Buy any catalog product directly — `{ productId, quantity?, idempotencyKey? }` (up to 10 units per order) |
| GET | `/me` | The current user's orders (flash, direct and cart orders together) |
| GET | `/:id` | Single order |
| POST | `/:id/cancel` | Cancel a still-`pending` order and release its stock reservation |
| GET | `/admin/all` | admin — every order |

An order's `orderType` is one of `flash`, `direct`, or `cart`. `flash`/`direct` orders have a single `product`/`quantity`; `cart` orders have an `items[]` array, one line per product bought together in that checkout.

### Payments — `/api/payments`

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/razorpay/order/:orderId` | user | Create a Razorpay order for an existing pending FlashMart order |
| POST | `/razorpay/verify` | user | Verify the checkout signature and mark the order paid |
| POST | `/razorpay/webhook` | – (HMAC-verified) | Razorpay's server-to-server payment confirmation |
| POST | `/mock/:orderId` | user | Instantly mark an order paid — only meaningful when `PAYMENT_MODE=mock` |

---

## Project Structure

```
src/
├── app.js                  Express app setup, route mounting
├── config/db.js            MongoDB connection
├── controllers/            Route handlers (auth, products, flashSale, cart, orders, payments)
├── jobs/saleScheduler.js   Cron jobs: sale lifecycle, pending-order expiry, sale queue replenishment
├── middleware/             auth, rate limiting, validation, error handling
├── models/                 User, Product, FlashSale, Cart, Order, Activity, UserPurchase
├── routes/                 Route definitions per resource
├── seed/seed.js             Demo data seeding script
├── sockets/index.js         Socket.IO setup and emit helpers
└── utils/                   ApiError, ApiResponse, shared order-fulfillment logic
server.js                   Entry point
```

---

## Docker

```bash
docker build -t flashmart-backend .
docker run -p 3000:3000 --env-file .env flashmart-backend
```

Or run the whole stack (backend + frontend + MongoDB) via the root [`docker-compose.yml`](../docker-compose.yml).

---

## Deployment (Render or any Node host)

1. Point the service at the `Backend/` folder
2. Either use the included `Dockerfile`, or set Build Command `npm ci --omit=dev` and Start Command `npm start`
3. Set all env vars from the table above in the host's dashboard (never commit `.env`)
4. Use MongoDB Atlas for the database on managed hosts without persistent storage
5. Set `CLIENT_URL` to your deployed frontend's URL — this is checked for both CORS and Socket.IO
6. Run `npm run seed` once via the host's shell/console after first deploy
7. If using Razorpay webhooks, point the webhook URL at `https://<your-backend>/api/payments/webhook`

---

## Author

Aayush

Full-stack developer focused on scalable UI systems, real-time commerce architecture, and production-style application design.

