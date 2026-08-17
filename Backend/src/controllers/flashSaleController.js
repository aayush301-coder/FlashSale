import asyncHandler from "express-async-handler";
import FlashSale from "../models/FlashSale.js";
import Product from "../models/Product.js";
import Activity from "../models/Activity.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";

function serializeSale(sale) {
  const obj = sale.toObject ? sale.toObject({ virtuals: true }) : sale;
  return obj;
}

// @route GET /api/sales/active
// Returns the currently active sale (soonest ending first). Falls back to the most
// imminent scheduled sale so the UI always has something meaningful to render.
export const getActiveSale = asyncHandler(async (req, res) => {
  let sale = await FlashSale.findOne({ status: "active" })
    .sort({ endsAt: 1 })
    .populate("product");

  let fallback = false;
  if (!sale) {
    sale = await FlashSale.findOne({ status: "scheduled" })
      .sort({ startsAt: 1 })
      .populate("product");
    fallback = true;
  }

  if (!sale) {
    return sendResponse(res, 200, "No active or upcoming sale", { sale: null });
  }

  sendResponse(res, 200, "Active sale fetched", { sale: serializeSale(sale), isUpcomingFallback: fallback });
});

// @route GET /api/sales/upcoming
export const getUpcomingSales = asyncHandler(async (req, res) => {
  const sales = await FlashSale.find({ status: "scheduled" })
    .sort({ startsAt: 1 })
    .limit(12)
    .populate("product");

  sendResponse(res, 200, "Upcoming sales fetched", { sales: sales.map(serializeSale) });
});

// @route GET /api/sales/:id
export const getSaleById = asyncHandler(async (req, res) => {
  const sale = await FlashSale.findById(req.params.id).populate("product");
  if (!sale) throw new ApiError(404, "Flash sale not found");
  sendResponse(res, 200, "Sale fetched", { sale: serializeSale(sale) });
});

// @route GET /api/sales/:id/status
// Lightweight polling endpoint (fallback for clients without a live socket connection).
export const getSaleStatus = asyncHandler(async (req, res) => {
  const sale = await FlashSale.findById(req.params.id).select(
    "status soldCount totalStock startsAt endsAt baseBuyers"
  );
  if (!sale) throw new ApiError(404, "Flash sale not found");
  sendResponse(res, 200, "Sale status", serializeSale(sale));
});

// @route GET /api/sales/:id/activity
export const getSaleActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.find({ flashSale: req.params.id })
    .sort({ createdAt: -1 })
    .limit(20);
  sendResponse(res, 200, "Activity fetched", { activity });
});

// @route GET /api/sales (admin) - all sales regardless of status
export const listAllSales = asyncHandler(async (req, res) => {
  const sales = await FlashSale.find({}).sort({ createdAt: -1 }).populate("product");
  sendResponse(res, 200, "All sales fetched", { sales: sales.map(serializeSale) });
});

// @route POST /api/sales (admin)
export const createFlashSale = asyncHandler(async (req, res) => {
  const { productId, price, originalPrice, totalStock, maxPerUser, startsAt, endsAt, baseBuyers } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new ApiError(404, "Product not found");

  const starts = new Date(startsAt);
  const ends = new Date(endsAt);
  if (Number.isNaN(starts.getTime()) || Number.isNaN(ends.getTime()) || ends <= starts) {
    throw new ApiError(400, "endsAt must be after startsAt");
  }

  const status = starts <= new Date() ? "active" : "scheduled";

  const sale = await FlashSale.create({
    product: product._id,
    price,
    originalPrice,
    totalStock,
    maxPerUser: maxPerUser || 1,
    baseBuyers: baseBuyers || 150,
    startsAt: starts,
    endsAt: ends,
    status,
    createdBy: req.user._id,
  });

  const populated = await sale.populate("product");
  sendResponse(res, 201, "Flash sale created", { sale: serializeSale(populated) });
});

// @route PUT /api/sales/:id (admin)
export const updateFlashSale = asyncHandler(async (req, res) => {
  const allowed = ["price", "originalPrice", "totalStock", "maxPerUser", "startsAt", "endsAt", "status", "baseBuyers"];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }

  const sale = await FlashSale.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true }).populate(
    "product"
  );
  if (!sale) throw new ApiError(404, "Flash sale not found");
  sendResponse(res, 200, "Flash sale updated", { sale: serializeSale(sale) });
});

// @route DELETE /api/sales/:id (admin)
export const cancelFlashSale = asyncHandler(async (req, res) => {
  const sale = await FlashSale.findByIdAndUpdate(req.params.id, { status: "cancelled" }, { new: true });
  if (!sale) throw new ApiError(404, "Flash sale not found");
  sendResponse(res, 200, "Flash sale cancelled", { sale: serializeSale(sale) });
});

export default {
  getActiveSale,
  getUpcomingSales,
  getSaleById,
  getSaleStatus,
  getSaleActivity,
  listAllSales,
  createFlashSale,
  updateFlashSale,
  cancelFlashSale,
};
