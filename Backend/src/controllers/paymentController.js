import crypto from "crypto";
import asyncHandler from "express-async-handler";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";
import { releaseOrderReservation, clearCartIfNeeded } from "../utils/orderFulfillment.js";

let razorpayInstance = null;
async function getRazorpay() {
  if (razorpayInstance) return razorpayInstance;
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new ApiError(500, "Razorpay keys are not configured on the server");
  }
  const { default: Razorpay } = await import("razorpay");
  razorpayInstance = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
  return razorpayInstance;
}

// @route POST /api/payments/razorpay/order/:orderId
// Creates a Razorpay order for an already-created (pending) FlashMart order.
export const createRazorpayOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (order.status !== "pending") throw new ApiError(409, `Order is already "${order.status}"`);

  // Re-use an existing Razorpay order if we already created one for this order
  // (e.g. the buyer re-opened the checkout modal) instead of creating a duplicate.
  if (order.payment?.orderId) {
    return sendResponse(res, 200, "Razorpay order already exists", {
      keyId: process.env.RAZORPAY_KEY_ID,
      amount: Math.round(order.totalAmount * 100),
      currency: "INR",
      razorpayOrderId: order.payment.orderId,
      orderId: order._id,
    });
  }

  const razorpay = await getRazorpay();
  const rpOrder = await razorpay.orders.create({
    amount: Math.round(order.totalAmount * 100), // paise - always derived server-side, never trusts the client
    currency: "INR",
    receipt: String(order._id),
    notes: { orderId: String(order._id), userId: String(req.user._id) },
  });

  order.payment.orderId = rpOrder.id;
  order.payment.provider = "razorpay";
  await order.save();

  sendResponse(res, 200, "Razorpay order created", {
    keyId: process.env.RAZORPAY_KEY_ID,
    amount: rpOrder.amount,
    currency: rpOrder.currency,
    razorpayOrderId: rpOrder.id,
    orderId: order._id,
  });
});

// @route POST /api/payments/razorpay/verify
// Verifies the signature Razorpay's checkout.js returns after a successful payment.
// This is the client-side confirmation path; the webhook below is the server-side
// safety net in case the browser closes/crashes before this call completes.
export const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(400, "Missing payment verification fields");
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");

  // Already settled (e.g. the webhook beat this request to it, or a retried call) -
  // just report the current state instead of re-processing.
  if (order.status === "paid") {
    return sendResponse(res, 200, "Payment already verified", { order });
  }
  if (order.status !== "pending") {
    throw new ApiError(409, `Order is not payable (status "${order.status}")`);
  }
  if (order.payment?.orderId && order.payment.orderId !== razorpay_order_id) {
    throw new ApiError(400, "Razorpay order id does not match this order");
  }

  const expected = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expected !== razorpay_signature) {
    order.status = "failed";
    await order.save();
    await releaseOrderReservation(order);
    throw new ApiError(400, "Payment verification failed");
  }

  order.status = "paid";
  order.payment.paymentId = razorpay_payment_id;
  order.payment.signature = razorpay_signature;
  order.payment.paidAt = new Date();
  await order.save();
  await clearCartIfNeeded(order);

  sendResponse(res, 200, "Payment verified successfully", { order });
});

// @route POST /api/payments/razorpay/webhook
// Server-to-server safety net configured in the Razorpay dashboard, so a payment
// still gets reconciled even if the buyer's browser never calls /verify (closed tab,
// network drop after paying, etc). Verified using RAZORPAY_WEBHOOK_SECRET, NOT the
// key secret, and reads the raw request body (see app.js's express.json verify hook).
export const razorpayWebhook = asyncHandler(async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) {
    // Not configured - acknowledge but do nothing, rather than 500ing on every event.
    return res.status(200).json({ received: true, note: "webhook secret not configured" });
  }

  const signature = req.headers["x-razorpay-signature"];
  const expected = crypto.createHmac("sha256", secret).update(req.rawBody || "").digest("hex");
  if (!signature || signature !== expected) {
    throw new ApiError(400, "Invalid webhook signature");
  }

  const event = req.body?.event;
  const payload = req.body?.payload?.payment?.entity;
  const razorpayOrderId = payload?.order_id;

  if (razorpayOrderId && (event === "payment.captured" || event === "payment.failed")) {
    const order = await Order.findOne({ "payment.orderId": razorpayOrderId });
    if (order && order.status === "pending") {
      if (event === "payment.captured") {
        order.status = "paid";
        order.payment.paymentId = payload.id;
        order.payment.paidAt = new Date();
        await order.save();
        await clearCartIfNeeded(order);
      } else {
        order.status = "failed";
        await order.save();
        await releaseOrderReservation(order);
      }
    }
  }

  res.status(200).json({ received: true });
});

// @route POST /api/payments/mock/:orderId
// Dev/demo helper: instantly marks a pending order as paid without any real gateway.
// Only meaningful when PAYMENT_MODE=mock (orders are already auto-paid on creation in
// that mode, but this endpoint stays available for testing a manual pay step in the UI).
export const mockPay = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);
  if (!order) throw new ApiError(404, "Order not found");
  if (String(order.user) !== String(req.user._id)) throw new ApiError(403, "Not your order");
  if (order.status !== "pending") throw new ApiError(409, `Order is already "${order.status}"`);

  order.status = "paid";
  order.payment = { provider: "mock", paymentId: `mock_${Date.now()}`, paidAt: new Date() };
  await order.save();
  await clearCartIfNeeded(order);

  sendResponse(res, 200, "Payment successful (mock)", { order });
});

export default { createRazorpayOrder, verifyRazorpayPayment, razorpayWebhook, mockPay };
