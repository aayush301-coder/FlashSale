import mongoose from "mongoose";

const flashSaleSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },

    // Snapshot pricing for this specific sale (a product can run in multiple sales over time
    // with different prices, so we do NOT rely on Product.price).
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, required: true, min: 0 },

    totalStock: { type: Number, required: true, min: 1 },
    // soldCount is the ONLY field mutated during a purchase. It is always updated with an
    // atomic conditional $inc (see FlashSale.reserveStock) so concurrent buyers can never
    // push soldCount past totalStock, no matter how many requests arrive at once.
    soldCount: { type: Number, default: 0, min: 0 },

    maxPerUser: { type: Number, default: 1, min: 1 },

    // A baseline "现在有多少人在看/抢" figure the live activity + stats bar animate around.
    // Real buyer presence (socket connections in the sale room) is layered on top of this.
    baseBuyers: { type: Number, default: 150 },

    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },

    status: {
      type: String,
      enum: ["scheduled", "active", "ended", "cancelled"],
      default: "scheduled",
      index: true,
    },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

flashSaleSchema.index({ status: 1, startsAt: 1 });
flashSaleSchema.index({ status: 1, endsAt: 1 });

flashSaleSchema.virtual("stockLeft").get(function stockLeft() {
  return Math.max(this.totalStock - this.soldCount, 0);
});

flashSaleSchema.virtual("percentage").get(function percentage() {
  if (!this.totalStock) return 0;
  return Math.min((this.soldCount / this.totalStock) * 100, 100);
});

flashSaleSchema.virtual("discount").get(function discount() {
  if (!this.originalPrice) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

flashSaleSchema.set("toJSON", { virtuals: true });
flashSaleSchema.set("toObject", { virtuals: true });

/**
 * Atomically reserve `quantity` units of stock for this flash sale.
 *
 * This is the crux of the whole "concurrency problem" described in the project spec:
 * many buyers can hit this at the same instant when stock = 1. Because the condition
 * (status active AND soldCount + quantity <= totalStock) and the $inc mutation happen
 * in a SINGLE atomic MongoDB findOneAndUpdate, the database guarantees only requests
 * that would not overshoot totalStock can succeed - regardless of request volume or
 * timing. No manual locks, no race windows.
 *
 * Returns the updated document, or null if the sale is not active / not enough stock.
 */
flashSaleSchema.statics.reserveStock = async function reserveStock(saleId, quantity) {
  const FlashSale = this;
  const now = new Date();
  return FlashSale.findOneAndUpdate(
    {
      _id: saleId,
      status: "active",
      startsAt: { $lte: now },
      endsAt: { $gt: now },
      $expr: { $lte: [{ $add: ["$soldCount", quantity] }, "$totalStock"] },
    },
    { $inc: { soldCount: quantity } },
    { new: true }
  );
};

/**
 * Best-effort compensation if stock was reserved but the order could not be
 * completed afterwards (e.g. DB write failure creating the Order document).
 */
flashSaleSchema.statics.releaseStock = async function releaseStock(saleId, quantity) {
  const FlashSale = this;
  return FlashSale.findOneAndUpdate(
    { _id: saleId },
    { $inc: { soldCount: -Math.abs(quantity) } },
    { new: true }
  );
};

export default mongoose.model("FlashSale", flashSaleSchema);
