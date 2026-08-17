import { Router } from "express";
import { body } from "express-validator";
import {
  getProducts,
  getCategories,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", getProducts);
router.get("/meta/categories", getCategories);
router.get("/:id", getProduct);

router.post(
  "/",
  protect,
  authorize("admin"),
  [body("title").trim().notEmpty().withMessage("Title is required")],
  validate,
  createProduct
);

router.put("/:id", protect, authorize("admin"), updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);

export default router;
