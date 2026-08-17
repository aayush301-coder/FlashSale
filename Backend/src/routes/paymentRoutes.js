import { Router } from "express";
import { createRazorpayOrder, verifyRazorpayPayment, razorpayWebhook, mockPay } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

// Public: called server-to-server by Razorpay itself, verified via HMAC signature
// inside the controller - must NOT go through the user JWT `protect` middleware.
router.post("/razorpay/webhook", razorpayWebhook);

router.use(protect);

router.post("/razorpay/order/:orderId", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayPayment);
router.post("/mock/:orderId", mockPay);

export default router;
