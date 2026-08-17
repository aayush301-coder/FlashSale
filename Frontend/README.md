# FlashMart

A high-performance real-time flash sale platform built with React, designed to simulate large-scale e-commerce sale events with live stock updates, urgency-driven UI, dynamic product rendering, and scalable frontend architecture.

---

# Preview

FlashMart recreates the experience of modern high-concurrency sale platforms used by large e-commerce systems.

Core experience includes:

* Real-time stock visualization
* Dynamic product rendering
* Live sale countdowns
* Purchase activity feeds
* High-conversion UI patterns
* Flash-sale optimized layout system
* Scalable component architecture

---

# Features

## Real-Time Flash Sale Experience

* Live countdown timer
* Dynamic stock depletion UI
* Live buyers counter
* Real-time sold progress bar
* Purchase urgency indicators

## Dynamic Product Rendering

Products are fully data-driven.

The UI updates automatically when product data changes from APIs or backend services.

Supports:

* Product images
* Pricing
* Discounts
* Ratings
* Reviews
* Inventory data
* Buyers metrics

## Scalable React Architecture

Structured using reusable modular components.

Architecture designed for:

* maintainability
* scalability
* backend integration
* feature expansion
* state management evolution

## High-Performance UI Design

Optimized dashboard-style layout inspired by modern commerce systems.

Includes:

* responsive grid layout
* reusable UI sections
* component isolation
* scalable styling structure

## Backend-Ready Frontend

The frontend is intentionally built to support future integration with:

* REST APIs
* WebSockets
* real-time stock systems
* payment systems
* authentication
* inventory services

---

# Tech Stack

## Frontend

* React
* Vite
* JavaScript
* CSS3

## Planned Integrations

* Node.js
* Express
* MongoDB
* Socket.IO
* Redis

---

# Project Structure

```bash
src/
│
├── pages/
├── components/
│   ├── product/
│   ├── activity/
│   ├── sales/
│
├── hooks/
├── context/
├── constants/
├── assets/
├── styles/
└── utils/
```

---

# Architecture Highlights

## Component-Driven Design

Large UI sections are broken into isolated reusable components.

Example:

```bash
ProductSection
├── ProductDisplay
├── ProductDetails
├── StockPanel
└── StatsBar
```

This structure prevents:

* layout chaos
* style duplication
* prop drilling complexity
* scaling bottlenecks

---

# Dynamic Rendering System

The UI is powered through centralized product data.

Example:

```js
const product = {
  title,
  image,
  price,
  stockLeft,
  sold,
  buyers,
}
```

This allows seamless future backend/API integration.

---

# Performance Considerations

The project is structured to support future high-scale systems.

Focus areas include:

* reusable rendering
* isolated state logic
* minimal component coupling
* backend scalability readiness
* optimized UI composition

---

# UI/UX Goals

FlashMart is designed around conversion-focused commerce principles.

Key UX patterns:

* urgency creation
* scarcity visualization
* high-visibility CTAs
* trust indicators
* real-time interaction feedback
* clean dashboard hierarchy

---

# Future Roadmap

## Real-Time Backend Integration

* WebSocket stock updates
* live purchase activity
* concurrent buyer handling

## Authentication System

* user accounts
* purchase history
* saved products

## Admin Dashboard

* sale management
* inventory control
* analytics
* product scheduling

## Payment Integration

* Stripe
* Razorpay
* secure checkout flow

## Advanced Features

* queue systems
* anti-bot protection
* purchase throttling
* distributed inventory management
* analytics dashboard

---

# Challenges Solved

This project focuses heavily on frontend system design rather than static UI cloning.

Key engineering challenges addressed:

* scalable component architecture
* dynamic rendering pipelines
* layout modularity
* reusable design systems
* future backend compatibility
* state-ready structure

---

# Why This Project Matters

Most frontend projects stop at static landing pages.

FlashMart focuses on:

* system thinking
* scalability
* real-time commerce patterns
* maintainable frontend engineering
* production-style UI architecture

This project demonstrates the ability to build beyond simple components into scalable application structure.

---

# Installation

```bash
git clone <repository-url>
```

```bash
cd flashmart
```

```bash
npm install
```

```bash
npm run dev
```

---

# Author

Aayush

Frontend Developer focused on scalable UI systems, product architecture, and high-performance web experiences.

---

# License

MIT License

---

# Backend Integration (New)

This frontend is now wired to the FlashMart backend (`flashmart-backend`, provided separately).

## Setup

```bash
npm install
cp .env.example .env   # defaults already point at http://localhost:5000
npm run dev
```

Make sure the backend is running first (`npm run dev` in `flashmart-backend`, after `npm run seed`).

## What's new

- **Auth**: `/login` and `/register` pages, JWT stored in `localStorage`, `AuthContext` exposes
  `user`, `isAuthenticated`, `login`, `register`, `logout`.
- **Live data**: `SaleContext` now fetches the active + upcoming sales from the API on load and
  keeps stock/buyers/live-activity in sync in real time over Socket.IO (`stock:update`,
  `buyers:update`, `activity:new`, `presence:update`, `sale:status:global`).
- **Real purchases**: `BUY NOW` calls `POST /api/orders` with an idempotency key, shows
  loading/success/error state on the button, and requires login (redirects to `/login` if signed out).
- **Orders page** (`/orders`, protected route): view your order history and cancel pending orders.
- **Graceful fallback**: if the backend isn't reachable, the UI falls back to the original local
  mock data so the page is never blank — check the browser console for a warning in that case.

## Environment variables (`.env`)

```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
