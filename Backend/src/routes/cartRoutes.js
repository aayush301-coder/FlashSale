import { Router } from "express";
import { body, param } from "express-validator";
import { getCart, addItem, updateItem, removeItem, clearCart, checkoutCart } from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { purchaseLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.use(protect);

router.get("/", getCart);

router.post(
  "/items",
  [
    body("productId").notEmpty().withMessage("productId is required"),
    body("quantity").optional().isInt({ min: 1 }).withMessage("quantity must be a positive integer"),
  ],
  validate,
  addItem
);

router.patch(
  "/items/:productId",
  [
    param("productId").notEmpty(),
    body("quantity").isInt({ min: 1 }).withMessage("quantity must be a positive integer"),
  ],
  validate,
  updateItem
);

router.delete("/items/:productId", [param("productId").notEmpty()], validate, removeItem);

router.delete("/", clearCart);

router.post(
  "/checkout",
  purchaseLimiter,
  [body("idempotencyKey").optional().isString()],
  validate,
  checkoutCart
);

export default router;
