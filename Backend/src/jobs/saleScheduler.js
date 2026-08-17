import cron from "node-cron";
import FlashSale from "../models/FlashSale.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Activity from "../models/Activity.js";
import { emitSaleStatus, emitBuyersUpdate, emitActivity } from "../sockets/index.js";
import { releaseOrderReservation } from "../utils/orderFulfillment.js";

const PENDING_ORDER_TIMEOUT_MS = (Number(process.env.PENDING_ORDER_TIMEOUT_MINUTES) || 15) * 60 * 1000;
const SALE_QUEUE_TARGET = 3;
const SALE_DURATION_MS = 6 * 60 * 60 * 1000;
const SALE_GAP_MS = 30 * 60 * 1000;

async function expirePendingOrders() {
  const cutoff = new Date(Date.now() - PENDING_ORDER_TIMEOUT_MS);
  const stale = await Order.find({
    status: "pending",
    "payment.provider": "razorpay",
    createdAt: { $lte: cutoff },
  });

  for (const order of stale) {
    order.status = "failed";
    order.cancelledAt = new Date();
    await order.save();
    await releaseOrderReservation(order);
  }

  if (stale.length) {
    console.log(`[saleScheduler] expired ${stale.length} abandoned pending order(s), reservations released`);
  }
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Keeps a rolling queue of flash sales alive indefinitely: whenever the number of
// active+scheduled sales drops below SALE_QUEUE_TARGET, new sales are scheduled from
// catalog products that aren't currently on sale, chained back-to-back after the last
// one in the queue. Ended sales naturally drop out of the "busy" list, so a product
// becomes eligible for a new flash sale again later.
async function ensureUpcomingSales() {
  const openSales = await FlashSale.find({ status: { $in: ["scheduled", "active"] } }).sort({ endsAt: -1 });
  const needed = SALE_QUEUE_TARGET - openSales.length;
  if (needed <= 0) return;

  const busyProductIds = openSales.map((s) => s.product);
  const candidates = await Product.find({
    isActive: true,
    stock: { $gt: 0 },
    _id: { $nin: busyProductIds },
  });
  if (!candidates.length) return;

  const picks = shuffle(candidates).slice(0, needed);
  let cursor = openSales.length ? openSales[0].endsAt.getTime() : Date.now() + 60 * 1000;

  for (const product of picks) {
    const startsAt = new Date(cursor);
    const endsAt = new Date(cursor + SALE_DURATION_MS);
    const discountPct = 0.4 + Math.random() * 0.3;
    const price = Math.max(1, Math.round(product.price * (1 - discountPct)));
    const totalStock = Math.max(10, Math.min(product.stock, 50 + Math.floor(Math.random() * 150)));

    await FlashSale.create({
      product: product._id,
      price,
      originalPrice: product.price,
      totalStock,
      maxPerUser: 1 + Math.floor(Math.random() * 3),
      baseBuyers: 20 + Math.floor(Math.random() * 100),
      startsAt,
      endsAt,
      status: "scheduled",
    });

    cursor = endsAt.getTime() + SALE_GAP_MS;
  }

  console.log(`[saleScheduler] scheduled ${picks.length} new flash sale(s) to keep the queue topped up`);
}

export function startSaleScheduler() {
  cron.schedule("*/5 * * * * *", async () => {
    const now = new Date();

    try {
      const toActivate = await FlashSale.find({ status: "scheduled", startsAt: { $lte: now } });
      for (const sale of toActivate) {
        sale.status = "active";
        await sale.save();
        emitSaleStatus(String(sale._id), "active");
        const doc = await Activity.create({
          flashSale: sale._id,
          type: "sale_start",
          message: "Flash sale is now LIVE!",
        });
        emitActivity(String(sale._id), { id: doc._id, type: "sale_start", message: doc.message, createdAt: doc.createdAt });
      }

      const toEnd = await FlashSale.find({ status: "active", endsAt: { $lte: now } });
      for (const sale of toEnd) {
        sale.status = "ended";
        await sale.save();
        emitSaleStatus(String(sale._id), "ended");
        const doc = await Activity.create({
          flashSale: sale._id,
          type: "sale_end",
          message: "Flash sale has ended",
        });
        emitActivity(String(sale._id), { id: doc._id, type: "sale_end", message: doc.message, createdAt: doc.createdAt });
      }
    } catch (err) {
      console.error("[saleScheduler] lifecycle tick failed:", err.message);
    }
  });

  cron.schedule("*/4 * * * * *", async () => {
    try {
      const activeSales = await FlashSale.find({ status: "active" }).select("_id baseBuyers");
      for (const sale of activeSales) {
        const drift = Math.floor(Math.random() * 9) - 4; // -4..+4
        const buyers = Math.max(20, sale.baseBuyers + drift);
        emitBuyersUpdate(String(sale._id), buyers);
      }
    } catch (err) {
      console.error("[saleScheduler] buyer heartbeat failed:", err.message);
    }
  });

  cron.schedule("*/30 * * * * *", () => {
    expirePendingOrders().catch((err) => {
      console.error("[saleScheduler] expirePendingOrders failed:", err.message);
    });
  });

  cron.schedule("*/2 * * * *", () => {
    ensureUpcomingSales().catch((err) => {
      console.error("[saleScheduler] ensureUpcomingSales failed:", err.message);
    });
  });

  ensureUpcomingSales().catch((err) => {
    console.error("[saleScheduler] initial ensureUpcomingSales failed:", err.message);
  });

  console.log(
    `Sale scheduler started (lifecycle every 5s, buyer heartbeat every 4s, pending-order expiry every 30s / ${PENDING_ORDER_TIMEOUT_MS / 60000}min timeout)`
  );
}

export default startSaleScheduler;
