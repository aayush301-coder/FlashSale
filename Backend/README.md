# FlashMart Backend

Production-style Express + MongoDB + Socket.IO API powering the FlashMart flash-sale platform:
auth, products, flash sales, atomic (no-oversell) inventory, orders, payments (mock or Razorpay),
and real-time stock/activity/buyer broadcasts.

## Stack

- Node.js + Express
- MongoDB + Mongoose
- Socket.IO (real-time stock, live activity, buyer counts, sale lifecycle)
- JWT authentication, bcrypt password hashing
- express-validator, express-rate-limit, helmet, mongo-sanitize
- node-cron (sale scheduler: scheduled → active → ended)
- Razorpay SDK (optional; a "mock" payment mode works out of the box with no gateway keys)

## 1. Setup

```bash
cd flashsale-backend
npm install
cp .env.example .env
```

Edit `.env`:
- `MONGO_URI` – point at a local MongoDB (`mongodb://127.0.0.1:27017/flashmart`) or MongoDB Atlas.
- `JWT_SECRET` – any long random string.
- `CLIENT_URL` – your frontend origin (default `http://localhost:5173`).
- `PAYMENT_MODE` – leave as `mock` to test the full purchase flow with zero external setup.
  Switch to `razorpay` and fill in `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` for real payments.

## 2. Seed demo data

Creates an admin user, a demo user, the live flash sale (BoAt Airdopes, matching the frontend's
original mock data), and 4 upcoming sales.

```bash
npm run seed
```

Prints the admin/demo credentials and the live sale id to the console.

## 3. Run

```bash
npm run dev     # nodemon, auto-restart
npm start       # plain node
```

Server starts on `http://localhost:5000` (health check at `/api/health`).

## API overview

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account |
| POST | `/api/auth/login` | – | Login, returns JWT |
| GET  | `/api/auth/me` | user | Current user |
| GET  | `/api/products` | – | List products |
| GET  | `/api/sales/active` | – | Current live sale (falls back to nearest upcoming) |
| GET  | `/api/sales/upcoming` | – | Upcoming sales |
| GET  | `/api/sales/:id/status` | – | Polling fallback for stock/status |
| GET  | `/api/sales/:id/activity` | – | Recent live-activity feed |
| POST | `/api/orders` | user | Place an order (atomic stock reservation, idempotent) |
| GET  | `/api/orders/me` | user | My orders |
| POST | `/api/orders/:id/cancel` | user | Cancel a pending order (releases stock) |
| POST | `/api/payments/mock/:orderId` | user | Manually mark a pending order paid (mock mode) |
| POST | `/api/payments/razorpay/order/:orderId` | user | Create Razorpay order |
| POST | `/api/payments/razorpay/verify` | user | Verify Razorpay payment signature |
| POST | `/api/sales` `/api/products` etc. | admin | Admin CRUD for products/sales |

## How overselling is prevented

`FlashSale.reserveStock(saleId, qty)` performs a single atomic MongoDB
`findOneAndUpdate` with the condition `soldCount + qty <= totalStock` baked into the
query itself (via `$expr`), and the `$inc` mutation in the same operation. MongoDB
guarantees this check-and-increment is atomic per document, so however many concurrent
buyers hit "Buy Now" on the last unit, only requests that don't exceed `totalStock` can
ever succeed — no manual locks, no race window.

## Real-time events (Socket.IO)

Client emits `join:sale` with a sale id to join that sale's room, then listens for:
- `stock:update` — `{ saleId, soldCount, stockLeft, percentage, totalStock }`
- `activity:new` — `{ saleId, type, message, quantity, createdAt }`
- `buyers:update` — `{ saleId, currentBuyers }`
- `sale:status` / `sale:status:global` — lifecycle transitions
- `presence:update` — real connected-viewer count for the room

## Security notes

- Passwords hashed with bcrypt, JWT auth on all mutating routes.
- Server is the source of truth for price, stock, and sale status — the client can never
  set what it pays or trick the server into an oversold purchase.
- Idempotency keys prevent duplicate orders on retry.
- Rate limiting on auth and purchase endpoints.
- `helmet` + `express-mongo-sanitize` on all requests.

## Next steps for production

- Swap the polling-free scheduler for a distributed lock (e.g. Redis) if you run multiple
  API instances, so the cron lifecycle ticks don't run redundantly on every instance.
- Put Redis in front of `stockLeft` reads for very high read QPS.
- Add structured logging + monitoring (the spec's Phase 5).
