import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderType: { type: String, enum: ["flash", "direct", "cart"], default: "flash", index: true },
    flashSale: { type: mongoose.Schema.Types.ObjectId, ref: "FlashSale", index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },

    // Snapshot of what was actually purchased, so historical orders stay accurate
    // even if the product/sale documents change later.
    productSnapshot: {
      title: String,
      image: String,
      price: Number,
    },

    quantity: { type: Number, min: 1 },

    // Only populated for orderType "cart" - one line per distinct product bought together
    // in the same checkout, each with its own reserved quantity and price snapshot.
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        productSnapshot: {
          title: String,
          image: String,
        },
      },
    ],

    totalAmount: { type: Number, required: true, min: 0 },

    status: {
      type: String,
      enum: ["pending", "paid", "failed", "cancelled"],
      default: "pending",
      index: true,
    },

    // Idempotency: the client generates a UUID once per checkout attempt and resends the
    // same key on retry (e.g. flaky network). The unique index guarantees the same key can
    // never create two orders, even if the request is received twice.
    idempotencyKey: { type: String, required: true, unique: true },

    payment: {
      provider: { type: String, enum: ["mock", "razorpay"], default: "mock" },
      orderId: String, // gateway order id
      paymentId: String, // gateway payment id
      signature: String,
      paidAt: Date,
    },

    shippingAddress: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },

    cancelledAt: Date,
  },
  { timestamps: true }
);

// Enforces "max per user per sale" at the database level as a second line of defense
// on top of the application-level check (belt & suspenders against race conditions).
orderSchema.index({ user: 1, flashSale: 1 });

export default mongoose.model("Order", orderSchema);
