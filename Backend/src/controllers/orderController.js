import { v4 as uuidv4 } from "uuid";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import FlashSale from "../models/FlashSale.js";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Activity from "../models/Activity.js";
import UserPurchase from "../models/UserPurchase.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";
import maskUsername from "../utils/maskUsername.js";
import { emitStockUpdate, emitActivity } from "../sockets/index.js";
import { releaseOrderReservation } from "../utils/orderFulfillment.js";

const MAX_DIRECT_QUANTITY = 10;

async function broadcastStock(reserved) {
  const stockLeft = Math.max(reserved.totalStock - reserved.soldCount, 0);
  const percentage = Math.min((reserved.soldCount / reserved.totalStock) * 100, 100);
  emitStockUpdate(String(reserved._id), {
    soldCount: reserved.soldCount,
    stockLeft,
    percentage,
    totalStock: reserved.totalStock,
  });
  return { stockLeft, percentage };
}


export const createOrder = asyncHandler(async (req, res) => {
  const { flashSaleId, quantity = 1, idempotencyKey, shippingAddress } = req.body;
  const qty = Number(quantity);

  if (!mongoose.isValidObjectId(flashSaleId)) throw new ApiError(400, "Invalid flash sale id");
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, "Quantity must be a positive integer");

  const key = idempotencyKey || uuidv4();

  // Idempotent replay: if this exact checkout attempt already produced an order
  // (e.g. the client retried after a timeout), just return the original result
  // instead of charging/reserving twice.
  const existingByKey = await Order.findOne({ idempotencyKey: key });
  if (existingByKey) {
    return sendResponse(res, 200, "Order already processed", { order: existingByKey, replay: true });
  }

  const sale = await FlashSale.findById(flashSaleId).populate("product");
  if (!sale) throw new ApiError(404, "Flash sale not found");

  const now = new Date();
  if (sale.status === "scheduled" && sale.startsAt > now) {
    throw new ApiError(409, "This sale has not started yet");
  }
  if (sale.status === "ended" || sale.endsAt <= now) {
    throw new ApiError(409, "This sale has ended");
  }
  if (sale.status === "cancelled") {
    throw new ApiError(409, "This sale has been cancelled");
  }

  if (qty > sale.maxPerUser) {
    throw new ApiError(400, `You can purchase a maximum of ${sale.maxPerUser} unit(s) of this item`);
  }

  // ---- STEP 1: ATOMIC PER-USER QUOTA RESERVATION ----
  // Reserved BEFORE stock so a user who is already at their cap never causes a wasted
  // stock reservation. Atomic conditional update - see UserPurchase.reserveQuota.
  const quotaReserved = await UserPurchase.reserveQuota(req.user._id, sale._id, qty, sale.maxPerUser);
  if (!quotaReserved) {
    throw new ApiError(409, `Purchase limit reached (max ${sale.maxPerUser} per customer)`);
  }

  // ---- STEP 2: ATOMIC STOCK RESERVATION ----
  // This single conditional update is what prevents overselling when many buyers race
  // for the last units simultaneously. See FlashSale.reserveStock for details.
  const reserved = await FlashSale.reserveStock(sale._id, qty);
  if (!reserved) {
    // Compensate the quota reservation we just made - it was never fulfilled.
    await UserPurchase.releaseQuota(req.user._id, sale._id, qty);
    throw new ApiError(409, "Sorry, this item just sold out");
  }

  const paymentMode = process.env.PAYMENT_MODE === "razorpay" ? "razorpay" : "mock";
  const totalAmount = reserved.price * qty;

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      orderType: "flash",
      flashSale: sale._id,
      product: sale.product._id,
      productSnapshot: {
        title: sale.product.title,
        image: sale.product.image,
        price: reserved.price,
      },
      quantity: qty,
      totalAmount,
      status: paymentMode === "mock" ? "paid" : "pending",
      idempotencyKey: key,
      shippingAddress,
      payment:
        paymentMode === "mock"
          ? { provider: "mock", paymentId: `mock_${uuidv4()}`, paidAt: new Date() }
          : { provider: "razorpay" },
    });
  } catch (err) {
    // Compensate: release both the stock and the user quota we reserved,
    // since the order was never actually created.
    await FlashSale.releaseStock(sale._id, qty);
    await UserPurchase.releaseQuota(req.user._id, sale._id, qty);
    throw err;
  }

  // Broadcast fresh stock numbers + a live-activity entry to everyone watching this sale.
  const { stockLeft } = await broadcastStock(reserved);

  const activityMessage =
    qty > 1 ? `${maskUsername(req.user.name)} just bought ${qty} units` : `${maskUsername(req.user.name)} just bought this`;
  const activityDoc = await Activity.create({
    flashSale: sale._id,
    type: "purchase",
    message: activityMessage,
    displayName: maskUsername(req.user.name),
    quantity: qty,
  });
  emitActivity(String(sale._id), {
    id: activityDoc._id,
    type: "purchase",
    message: activityMessage,
    quantity: qty,
    createdAt: activityDoc.createdAt,
  });

  if (stockLeft > 0 && stockLeft <= 20) {
    const lowStockMsg = `Only ${stockLeft} items remaining!`;
    const lowStockDoc = await Activity.create({ flashSale: sale._id, type: "low_stock", message: lowStockMsg });
    emitActivity(String(sale._id), {
      id: lowStockDoc._id,
      type: "low_stock",
      message: lowStockMsg,
      createdAt: lowStockDoc.createdAt,
    });
  }

  sendResponse(res, 201, paymentMode === "mock" ? "Order placed and paid successfully" : "Order created, awaiting payment", {
    order,
    paymentMode,
  });
});

// @route POST /api/orders/product
// Buys any active catalog product directly, outside the flash-sale flow. Any signed-in
// user can purchase any number of different products, in quantities up to their
// available stock, with no per-user quota - this is the general "buy any product"
// checkout path, separate from the single-item flash-sale mechanism above.
export const createDirectOrder = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, idempotencyKey, shippingAddress } = req.body;
  const qty = Number(quantity);

  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, "Invalid product id");
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, "Quantity must be a positive integer");
  if (qty > MAX_DIRECT_QUANTITY) {
    throw new ApiError(400, `You can order a maximum of ${MAX_DIRECT_QUANTITY} unit(s) per order`);
  }

  const key = idempotencyKey || uuidv4();

  const existingByKey = await Order.findOne({ idempotencyKey: key });
  if (existingByKey) {
    return sendResponse(res, 200, "Order already processed", { order: existingByKey, replay: true });
  }

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  const reserved = await Product.reserveStock(product._id, qty);
  if (!reserved) throw new ApiError(409, "Not enough stock available for this quantity");

  const paymentMode = process.env.PAYMENT_MODE === "razorpay" ? "razorpay" : "mock";
  const totalAmount = Math.round((product.price || 0) * qty * 100) / 100;

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      orderType: "direct",
      product: product._id,
      productSnapshot: {
        title: product.title,
        image: product.image,
        price: product.price,
      },
      quantity: qty,
      totalAmount,
      status: paymentMode === "mock" ? "paid" : "pending",
      idempotencyKey: key,
      shippingAddress,
      payment:
        paymentMode === "mock"
          ? { provider: "mock", paymentId: `mock_${uuidv4()}`, paidAt: new Date() }
          : { provider: "razorpay" },
    });
  } catch (err) {
    await Product.releaseStock(product._id, qty);
    throw err;
  }

  sendResponse(
    res,
    201,
    paymentMode === "mock" ? "Order placed and paid successfully" : "Order created, awaiting payment",
    { order, paymentMode }
  );
});

// @route GET /api/orders/me
export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("product", "title image category")
    .populate("items.product", "title image category")
    .populate("flashSale", "price endsAt status");
  sendResponse(res, 200, "Your orders", { orders });
});

// @route GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid order id");
  const order = await Order.findById(req.params.id)
    .populate("product")
    .populate("items.product")
    .populate("flashSale");
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id) && req.user.role !== "admin") {
    throw new ApiError(403, "You cannot view this order");
  }
  sendResponse(res, 200, "Order fetched", { order });
});

// @route POST /api/orders/:id/cancel
// Used both for user-initiated cancellation of a still-pending order AND as the
// release path when a Razorpay checkout is dismissed/abandoned by the buyer.
export const cancelOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(400, "Invalid order id");
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id) && req.user.role !== "admin") {
    throw new ApiError(403, "You cannot cancel this order");
  }
  if (order.status !== "pending") {
    throw new ApiError(409, `Cannot cancel an order with status "${order.status}"`);
  }

  order.status = "cancelled";
  order.cancelledAt = new Date();
  await order.save();

  await releaseOrderReservation(order);

  sendResponse(res, 200, "Order cancelled", { order });
});

// @route GET /api/orders (admin)
export const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({})
    .sort({ createdAt: -1 })
    .limit(200)
    .populate("user", "name email")
    .populate("product", "title");
  sendResponse(res, 200, "All orders", { orders });
});

export default { createOrder, createDirectOrder, getMyOrders, getOrder, cancelOrder, getAllOrders };
