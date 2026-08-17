import { useCallback, useState } from "react";
import orderApi from "../api/orderApi";
import { payWithRazorpay } from "../utils/payWithRazorpay";
import { useAuth } from "../context/AuthContext";

export function useBuyNow() {
  const { user, isAuthenticated } = useAuth();
  const [purchaseState, setPurchaseState] = useState({ status: "idle", message: null });

  const resetPurchaseState = useCallback(() => setPurchaseState({ status: "idle", message: null }), []);

  const buyNow = useCallback(
    async (product, quantity = 1) => {
      if (!isAuthenticated) {
        return { ok: false, requiresLogin: true };
      }

      setPurchaseState({ status: "loading", message: null });

      let order;
      let paymentMode;
      try {
        const idempotencyKey =
          window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        const res = await orderApi.createDirect({
          productId: product._id || product.id,
          quantity,
          idempotencyKey,
        });
        order = res.data.order;
        paymentMode = res.data.paymentMode;
      } catch (err) {
        setPurchaseState({ status: "error", message: err.message });
        return { ok: false, message: err.message };
      }

      if (order.status === "paid" || paymentMode === "mock") {
        setPurchaseState({ status: "success", message: "Order placed and paid successfully!" });
        return { ok: true, order };
      }

      setPurchaseState({ status: "redirecting", message: "Opening secure payment..." });
      try {
        const result = await payWithRazorpay(order, user);
        if (result.ok) {
          setPurchaseState({ status: "success", message: result.message });
        } else {
          setPurchaseState({ status: "error", message: result.message });
        }
        return result;
      } catch (err) {
        setPurchaseState({ status: "error", message: err.message || "Payment could not be started." });
        return { ok: false, message: err.message };
      }
    },
    [isAuthenticated, user]
  );

  return { buyNow, purchaseState, resetPurchaseState };
}

export default useBuyNow;
