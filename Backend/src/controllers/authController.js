import asyncHandler from "express-async-handler";
import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import sendResponse from "../utils/ApiResponse.js";
import generateToken from "../utils/generateToken.js";

// @route POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const user = await User.create({ name, email, password, phone });
  const token = generateToken(user._id, user.role);

  sendResponse(res, 201, "Account created successfully", {
    user: user.toSafeObject(),
    token,
  });
});

// @route POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isActive) {
    throw new ApiError(403, "This account has been disabled");
  }

  const token = generateToken(user._id, user.role);

  sendResponse(res, 200, "Logged in successfully", {
    user: user.toSafeObject(),
    token,
  });
});

// @route GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, "Current user", { user: req.user.toSafeObject() });
});

export default { register, login, getMe };
