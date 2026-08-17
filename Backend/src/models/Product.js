import mongoose from "mongoose";

const specSchema = new mongoose.Schema(
  {
    icon: { type: String, default: "audio" },
    label: { type: String, required: true },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subtitle: { type: String, trim: true, default: "" },
    description: { type: String, default: "" },
    category: { type: String, default: "general", index: true },
    brand: { type: String, trim: true, default: "" },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    specs: { type: [specSchema], default: [] },
    price: { type: Number, default: 0, min: 0 },
    originalPrice: { type: Number, default: 0, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

productSchema.index({ title: "text", subtitle: "text", description: "text", brand: "text" });

productSchema.virtual("discount").get(function discount() {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

productSchema.statics.reserveStock = async function reserveStock(productId, quantity) {
  const Product = this;
  return Product.findOneAndUpdate(
    { _id: productId, isActive: true, stock: { $gte: quantity } },
    { $inc: { stock: -Math.abs(quantity) } },
    { new: true }
  );
};

productSchema.statics.releaseStock = async function releaseStock(productId, quantity) {
  const Product = this;
  return Product.findOneAndUpdate(
    { _id: productId },
    { $inc: { stock: Math.abs(quantity) } },
    { new: true }
  );
};

export default mongoose.model("Product", productSchema);
