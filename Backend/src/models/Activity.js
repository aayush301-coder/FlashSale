import mongoose from "mongoose";

// Lightweight persisted feed so a client that just loaded the page has something to
// show immediately, before any new live socket events arrive.
const activitySchema = new mongoose.Schema(
  {
    flashSale: { type: mongoose.Schema.Types.ObjectId, ref: "FlashSale", index: true },
    type: { type: String, enum: ["purchase", "join", "low_stock", "sale_start", "sale_end"], required: true },
    message: { type: String, required: true },
    displayName: String,
    quantity: Number,
  },
  { timestamps: true }
);

activitySchema.index({ createdAt: -1 });

export default mongoose.model("Activity", activitySchema);
