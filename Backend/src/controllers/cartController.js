import { v4 as uuidv4 } from "uuid";
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";
import { releaseOrderReservation } from "../utils/orderFulfillment.js";

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

async function serializeCart(cart) {
  const populated = await cart.populate("items.product");
  const items = populated.items
    .filter((item) => item.product)
    .map((item) => ({
      product: item.product,
      quantity: item.quantity,
      lineTotal: Math.round((item.product.price || 0) * item.quantity * 100) / 100,
    }));
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items, totalItems, totalAmount };
}

// @route GET /api/cart
export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  sendResponse(res, 200, "Cart fetched", { cart: await serializeCart(cart) });
});

// @route POST /api/cart/items
export const addItem = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const qty = Number(quantity);

  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, "Invalid product id");
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, "Quantity must be a positive integer");

  const product = await Product.findById(productId);
  if (!product || !product.isActive) throw new ApiError(404, "Product not found");

  const cart = await getOrCreateCart(req.user._id);
  const existing = cart.items.find((item) => String(item.product) === String(productId));
  if (existing) existing.quantity += qty;
  else cart.items.push({ product: productId, quantity: qty });

  await cart.save();
  sendResponse(res, 200, "Added to cart", { cart: await serializeCart(cart) });
});

// @route PATCH /api/cart/items/:productId
export const updateItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const qty = Number(req.body.quantity);

  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, "Invalid product id");
  if (!Number.isInteger(qty) || qty < 1) throw new ApiError(400, "Quantity must be a positive integer");

  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.find((i) => String(i.product) === String(productId));
  if (!item) throw new ApiError(404, "Item is not in your cart");

  item.quantity = qty;
  await cart.save();
  sendResponse(res, 200, "Cart updated", { cart: await serializeCart(cart) });
});

// @route DELETE /api/cart/items/:productId
export const removeItem = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  if (!mongoose.isValidObjectId(productId)) throw new ApiError(400, "Invalid product id");

  const cart = await getOrCreateCart(req.user._id);
  cart.items = cart.items.filter((i) => String(i.product) !== String(productId));
  await cart.save();
  sendResponse(res, 200, "Item removed from cart", { cart: await serializeCart(cart) });
});

// @route DELETE /api/cart
export const clearCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  cart.items = [];
  await cart.save();
  sendResponse(res, 200, "Cart cleared", { cart: await serializeCart(cart) });
});

// @route POST /api/cart/checkout
// Buys every item currently in the user's cart as a single order. Stock for every
// line is reserved atomically one product at a time; if any line can't be reserved
// the ones already reserved are rolled back so nothing is left half-purchased. The
// cart itself is left untouched until the order is actually paid - so a cancelled or
// failed payment naturally leaves the cart exactly as full as it was before checkout.
export const checkoutCart = asyncHandler(async (req, res) => {
  const { idempotencyKey, shippingAddress } = req.body;
  const key = idempotencyKey || uuidv4();

  const existingByKey = await Order.findOne({ idempotencyKey: key });
  if (existingByKey) {
    return sendResponse(res, 200, "Order already processed", { order: existingByKey, replay: true });
  }

  const cart = await getOrCreateCart(req.user._id);
  await cart.populate("items.product");
  const validItems = cart.items.filter((item) => item.product && item.product.isActive);
  if (!validItems.length) throw new ApiError(400, "Your cart is empty");

  const reservedItems = [];
  for (const item of validItems) {
    const reserved = await Product.reserveStock(item.product._id, item.quantity);
    if (!reserved) {
      await Promise.all(reservedItems.map((r) => Product.releaseStock(r.product, r.quantity)));
      throw new ApiError(409, `Not enough stock for "${item.product.title}"`);
    }
    reservedItems.push({ product: item.product._id, quantity: item.quantity });
  }

  const orderItems = validItems.map((item) => ({
    product: item.product._id,
    quantity: item.quantity,
    price: item.product.price || 0,
    productSnapshot: { title: item.product.title, image: item.product.image },
  }));
  const totalAmount = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const paymentMode = process.env.PAYMENT_MODE === "razorpay" ? "razorpay" : "mock";

  let order;
  try {
    order = await Order.create({
      user: req.user._id,
      orderType: "cart",
      items: orderItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      status: paymentMode === "mock" ? "paid" : "pending",
      idempotencyKey: key,
      shippingAddress,
      payment:
        paymentMode === "mock"
          ? { provider: "mock", paymentId: `mock_${uuidv4()}`, paidAt: new Date() }
          : { provider: "razorpay" },
    });
  } catch (err) {
    await releaseOrderReservation({ orderType: "cart", items: reservedItems, user: req.user._id });
    throw err;
  }

  if (order.status === "paid") {
    cart.items = [];
    await cart.save();
  }

  sendResponse(
    res,
    201,
    paymentMode === "mock" ? "Order placed and paid successfully" : "Order created, awaiting payment",
    { order, paymentMode }
  );
});

export default { getCart, addItem, updateItem, removeItem, clearCart, checkoutCart };
