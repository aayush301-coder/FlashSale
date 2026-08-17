import { Router } from "express";
import { body } from "express-validator";
import {
  getActiveSale,
  getUpcomingSales,
  getSaleById,
  getSaleStatus,
  getSaleActivity,
  listAllSales,
  createFlashSale,
  updateFlashSale,
  cancelFlashSale,
} from "../controllers/flashSaleController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/active", getActiveSale);
router.get("/upcoming", getUpcomingSales);
router.get("/admin/all", protect, authorize("admin"), listAllSales);
router.get("/:id", getSaleById);
router.get("/:id/status", getSaleStatus);
router.get("/:id/activity", getSaleActivity);

router.post(
  "/",
  protect,
  authorize("admin"),
  [
    body("productId").notEmpty().withMessage("productId is required"),
    body("price").isFloat({ min: 0 }).withMessage("price must be a positive number"),
    body("originalPrice").isFloat({ min: 0 }).withMessage("originalPrice must be a positive number"),
    body("totalStock").isInt({ min: 1 }).withMessage("totalStock must be at least 1"),
    body("startsAt").notEmpty().withMessage("startsAt is required"),
    body("endsAt").notEmpty().withMessage("endsAt is required"),
  ],
  validate,
  createFlashSale
);

router.put("/:id", protect, authorize("admin"), updateFlashSale);
router.delete("/:id", protect, authorize("admin"), cancelFlashSale);

export default router;
