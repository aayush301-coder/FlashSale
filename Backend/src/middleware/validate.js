import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

/** Runs after express-validator chains; turns validation errors into a 400 ApiError. */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new ApiError(
      400,
      "Validation failed",
      errors.array().map((e) => ({ field: e.path, message: e.msg }))
    );
  }
  next();
}

export default validate;
