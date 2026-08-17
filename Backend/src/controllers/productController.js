import asyncHandler from "express-async-handler";
import Product from "../models/Product.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";

// @route GET /api/products
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, page = 1, limit = 24 } = req.query;
  const query = { isActive: true };
  if (category) query.category = category;
  if (search) {
    const regex = new RegExp(search.trim().split(/\s+/).join("|"), "i");
    query.$or = [{ title: regex }, { subtitle: regex }, { description: regex }, { brand: regex }, { category: regex }];
  }

  const skip = (Number(page) - 1) * Number(limit);
  const [items, total] = await Promise.all([
    Product.find(query).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Product.countDocuments(query),
  ]);

  sendResponse(res, 200, "Products fetched", {
    items,
    total,
    page: Number(page),
    pages: Math.ceil(total / Number(limit)),
  });
});

// @route GET /api/products/meta/categories
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Product.distinct("category", { isActive: true });
  sendResponse(res, 200, "Categories fetched", { categories: categories.sort() });
});

// @route GET /api/products/:id
export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, "Product not found");
  sendResponse(res, 200, "Product fetched", { product });
});

// @route POST /api/products  (admin)
export const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...req.body, createdBy: req.user._id });
  sendResponse(res, 201, "Product created", { product });
});

// @route PUT /api/products/:id (admin)
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!product) throw new ApiError(404, "Product not found");
  sendResponse(res, 200, "Product updated", { product });
});

// @route DELETE /api/products/:id (admin)
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!product) throw new ApiError(404, "Product not found");
  sendResponse(res, 200, "Product deleted", null);
});

export default { getProducts, getCategories, getProduct, createProduct, updateProduct, deleteProduct };
