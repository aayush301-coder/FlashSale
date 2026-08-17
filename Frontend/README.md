# FlashMart Frontend

A high-performance, real-time flash-sale and e-commerce storefront built with React + Vite. FlashMart combines a full multi-category product catalog, a persistent server-synced cart, real Razorpay checkout, and a live flash-sale experience with real-time stock, countdowns, and a purchase activity feed over Socket.IO.

---

## Preview

FlashMart recreates the experience of modern high-concurrency sale platforms used by large e-commerce systems, alongside a full everyday shopping catalog.

Core experience includes:

* Real-time stock visualization
* Dynamic product rendering across many categories
* Live sale countdowns
* Purchase activity feeds
* A persistent shopping cart
* Real payment checkout via Razorpay
* High-conversion, urgency-driven UI patterns
* Scalable component architecture

---

## Features

### Catalog & Shopping

* Multi-category product grid (`/shop`) — laptops, mobiles, clothing, shoes, books, audio, headphones, wearables, accessories
* Search and category filtering
* Product detail pages (`/product/:id`) — any product is directly buyable via **Buy Now** or **Add to Cart**
* A cart that's synced with the backend per user — survives logout/login on any device, empties automatically once payment succeeds, and refills itself (stays untouched) if a payment is cancelled

### Real-Time Flash Sale Experience

* Live countdown timer
* Dynamic stock depletion UI, pushed over Socket.IO
* Live buyers counter
* Real-time sold progress bar
* Purchase urgency indicators
* Upcoming and past sales sections — the visible sale updates automatically when the backend's scheduler activates the next one, no page refresh needed

### Payments

* Real Razorpay Checkout modal, shared across the flash-sale, direct-purchase, and cart checkout flows (`src/utils/payWithRazorpay.js`)
* Handles success, failure, and dismissal states, keeping the UI and backend order status in sync

### Auth

* Register/login with JWT stored client-side
* Protected routes for cart, orders, and checkout

### Dynamic Product Rendering

Products are fully data-driven from the backend API — images, pricing, discounts, ratings, reviews, inventory, and buyer metrics all update automatically as backend data changes.

### Scalable React Architecture

Structured using reusable, modular components and context providers, designed for maintainability, feature expansion, and backend integration.

---

## Tech Stack

### Frontend

* React 19
* Vite
* React Router (v8)
* Axios — shared client with JWT attachment and normalized error handling
* Socket.IO client

### Backend (see [`../Backend/README.md`](../Backend/README.md))

* Node.js, Express
* MongoDB (Mongoose)
* Socket.IO
* JWT auth
* Razorpay SDK
* node-cron

---

## Setup

```bash
cd Frontend
npm install
cp .env.example .env
```

Edit `.env`:

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend REST API base URL, e.g. `http://localhost:3000/api` |
| `VITE_SOCKET_URL` | Backend Socket.IO origin, e.g. `http://localhost:3000` |

> Vite inlines these at **build time**. If you change them, rebuild (`npm run build`) rather than just restarting — this matters when deploying, since the value baked into a Netlify/Vercel build has to point at your live backend URL *before* you build.

Make sure the backend is running and seeded (see [`../Backend/README.md`](../Backend/README.md)), or the catalog and sale sections will be empty.

## Run

```bash
npm run dev        # http://localhost:5173
npm run build       # production build -> dist/
npm run preview     # serve the production build locally
npm run lint         # eslint
```

---

## Pages / Routes

| Route | Description |
|---|---|
| `/` | Home — flash sale banner, category strip, upcoming/past sales, live activity feed |
| `/shop` | Full product catalog — search (`?search=`) and category filter (`?category=`) |
| `/product/:id` | Product detail — Buy Now (direct purchase) or Add to Cart |
| `/cart` | Cart — adjust quantities, remove items, checkout (protected) |
| `/orders` | Order history — flash-sale, direct, and cart orders together (protected) |
| `/login`, `/register` | Auth forms |

---

## Project Structure

```
src/
├── api/                Axios clients per resource (auth, product, cart, order, payment, sale) + socket setup
├── components/
│   ├── product/          ProductCard, ProductSection, ProductDetails, StockPanel, BuyButton
│   ├── sales/              UpcomingSales, PastSalesSection
│   ├── activity/             LiveActivity
│   ├── routing/                ProtectedRoute
│   └── Navbar, FlashBanner, CategoryStrip, NotificationsPopover, HowItWorksModal
├── context/               AuthContext, SaleContext, CartContext
├── hooks/                   useTimer, useBuyNow
├── pages/                     Home, Shop, ProductDetail, Cart, Orders, Login, Register
├── utils/                       payWithRazorpay (shared checkout flow), loadRazorpayScript
├── constants/                     mockData (nav tabs, fallback demo data)
└── styles/                          Design tokens (variables.css) and global styles
```

### Component-Driven Design

Large UI sections are broken into isolated, reusable components:

```
ProductSection
├── ProductCard
├── ProductDetails
├── StockPanel
└── BuyButton
```

This structure keeps layout, styling, and state logic isolated per feature, avoiding prop-drilling and style duplication as the catalog and cart grew in scope.

---

## How Real-Time Updates Work

The app opens one Socket.IO connection (`src/api/socket.js`) and `SaleContext` subscribes to:

* `stock:update` — live stock bar / sold-count updates for the active flash sale
* `activity:new` — new entries in the purchase activity feed
* `sale:status:global` — fired whenever a sale changes status (e.g. one ends and the next scheduled one activates); the frontend re-fetches active/upcoming sales so the UI switches automatically

---

## How Payments Work in the UI

`src/utils/payWithRazorpay.js` is the single place that opens the Razorpay Checkout modal, verifies the payment with the backend, and reports back a normalized `{ ok, order?, message }` result. It's reused by:

* `SaleContext` — flash-sale purchases
* `useBuyNow` — direct product purchases from the product detail page
* `CartContext` — cart checkout

If the backend has `PAYMENT_MODE=mock` set, the checkout modal is skipped entirely and the order is marked paid instantly — useful for local development without Razorpay keys.

---

## Deployment (Netlify / Vercel)

1. Build command: `npm run build`, publish directory: `dist`
2. Set `VITE_API_URL` and `VITE_SOCKET_URL` to your deployed backend's URL in the platform's environment variable settings, then trigger a build
3. Add a SPA rewrite so client-side routes don't 404 on refresh/deep link:
   * **Netlify** — add `public/_redirects` containing: `/*    /index.html   200`
   * **Vercel** — add a `vercel.json` with a rewrite from `/(.*)` to `/index.html`

## Docker

```bash
docker build \
  --build-arg VITE_API_URL=http://localhost:3000/api \
  --build-arg VITE_SOCKET_URL=http://localhost:3000 \
  -t flashmart-frontend .
docker run -p 5173:80 flashmart-frontend
```

Or run the whole stack via the root [`docker-compose.yml`](../docker-compose.yml).

---

## Author

Aayush

Full-stack developer focused on scalable UI systems, real-time commerce architecture, and production-style application design.

---

