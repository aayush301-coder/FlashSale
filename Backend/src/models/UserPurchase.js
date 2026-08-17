import mongoose from "mongoose";

/**
 * Tracks how many units a given user has reserved/bought within a given flash sale.
 *
 * WHY THIS MODEL EXISTS:
 * The original implementation enforced "max per user" with a read-then-write check
 * (aggregate Order totals, compare to maxPerUser, THEN create the order). That is a
 * classic check-then-act race: two requests from the same user firing at the same
 * instant can both read "0 owned" before either has written anything, and both then
 * proceed to buy - letting a single user exceed maxPerUser under concurrency, exactly
 * the class of bug this project needs to not have.
 *
 * This model closes that gap the same way FlashSale.reserveStock closes the overselling
 * gap: a single atomic conditional update (never a separate read + write).
 */
const userPurchaseSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    flashSale: { type: mongoose.Schema.Types.ObjectId, ref: "FlashSale", required: true },
    quantity: { type: Number, required: true, default: 0, min: 0 },
  },
  { timestamps: true }
);

// One quota document per (user, sale). This uniqueness is what lets us safely
// handle the "first ever reservation for this user+sale" race below.
userPurchaseSchema.index({ user: 1, flashSale: 1 }, { unique: true });

/**
 * Atomically reserve `quantity` more units against a user's maxPerUser quota for a sale.
 * Returns the updated/created document, or null if the reservation would exceed maxPerUser.
 */
userPurchaseSchema.statics.reserveQuota = async function reserveQuota(userId, saleId, quantity, maxPerUser) {
  const UserPurchase = this;

  // Fast path: an existing quota doc for this user+sale, incremented only if it
  // would not push the total past maxPerUser. Atomic - safe under any concurrency.
  const updated = await UserPurchase.findOneAndUpdate(
    {
      user: userId,
      flashSale: saleId,
      $expr: { $lte: [{ $add: ["$quantity", quantity] }, maxPerUser] },
    },
    { $inc: { quantity } },
    { new: true }
  );
  if (updated) return updated;

  // No existing doc matched the condition. Either this user has never reserved
  // against this sale yet (no doc exists at all), or they exist but are already
  // at/near the cap. Distinguish the two without a second race window:
  if (quantity > maxPerUser) return null;

  try {
    // Will throw E11000 if another concurrent request already created the doc
    // between our findOneAndUpdate above and this insert.
    return await UserPurchase.create({ user: userId, flashSale: saleId, quantity });
  } catch (err) {
    if (err.code !== 11000) throw err;
    // Lost the creation race - the doc now exists, retry the atomic increment once.
    return UserPurchase.findOneAndUpdate(
      {
        user: userId,
        flashSale: saleId,
        $expr: { $lte: [{ $add: ["$quantity", quantity] }, maxPerUser] },
      },
      { $inc: { quantity } },
      { new: true }
    );
  }
};

/** Compensating release, e.g. when an order that reserved quota is later cancelled/failed/expired. */
userPurchaseSchema.statics.releaseQuota = async function releaseQuota(userId, saleId, quantity) {
  const UserPurchase = this;
  const doc = await UserPurchase.findOneAndUpdate(
    { user: userId, flashSale: saleId },
    { $inc: { quantity: -Math.abs(quantity) } },
    { new: true }
  );
  // Never let a released quota go negative due to any edge-case double-release.
  if (doc && doc.quantity < 0) {
    doc.quantity = 0;
    await doc.save();
  }
  return doc;
};

export default mongoose.model("UserPurchase", userPurchaseSchema);
