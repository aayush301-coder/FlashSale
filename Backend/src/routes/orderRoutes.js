import { Router } from "express";
import { body } from "express-validator";
import {
  createOrder,
  createDirectOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
  getAllOrders,
} from "../controllers/orderController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { purchaseLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.use(protect);

router.post(
  "/",
  purchaseLimiter,
  [
    body("flashSaleId").notEmpty().withMessage("flashSaleId is required"),
    body("quantity").optional().isInt({ min: 1 }).withMessage("quantity must be a positive integer"),
    body("idempotencyKey").optional().isString(),
  ],
  validate,
  createOrder
);

router.post(
  "/product",
  purchaseLimiter,
  [
    body("productId").notEmpty().withMessage("productId is required"),
    body("quantity").optional().isInt({ min: 1 }).withMessage("quantity must be a positive integer"),
    body("idempotencyKey").optional().isString(),
  ],
  validate,
  createDirectOrder
);

router.get("/me", getMyOrders);
router.get("/admin/all", authorize("admin"), getAllOrders);
router.get("/:id", getOrder);
router.post("/:id/cancel", cancelOrder);

export default router;
