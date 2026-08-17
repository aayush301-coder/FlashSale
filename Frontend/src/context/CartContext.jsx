import { createContext, useContext, useState, useEffect, useCallback } from "react";
import cartApi from "../api/cartApi";
import { payWithRazorpay } from "../utils/payWithRazorpay";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

const EMPTY_CART = { items: [], totalItems: 0, totalAmount: 0 };

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [loading, setLoading] = useState(false);
  const [checkoutState, setCheckoutState] = useState({ status: "idle", message: null });

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return;
    }
    setLoading(true);
    try {
      const res = await cartApi.get();
      setCart(res.data.cart);
    } catch {
      setCart(EMPTY_CART);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      if (!isAuthenticated) return { ok: false, requiresLogin: true };
      try {
        const res = await cartApi.addItem(product._id || product.id, quantity);
        setCart(res.data.cart);
        return { ok: true };
      } catch (err) {
        return { ok: false, message: err.message };
      }
    },
    [isAuthenticated]
  );

  const updateQuantity = useCallback(async (productId, quantity) => {
    const res = await cartApi.updateItem(productId, quantity);
    setCart(res.data.cart);
  }, []);

  const removeFromCart = useCallback(async (productId) => {
    const res = await cartApi.removeItem(productId);
    setCart(res.data.cart);
  }, []);

  const checkout = useCallback(async () => {
    setCheckoutState({ status: "loading", message: null });
    let order;
    let paymentMode;
    try {
      const idempotencyKey =
        window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const res = await cartApi.checkout({ idempotencyKey });
      order = res.data.order;
      paymentMode = res.data.paymentMode;
    } catch (err) {
      setCheckoutState({ status: "error", message: err.message });
      return { ok: false, message: err.message };
    }

    if (order.status === "paid" || paymentMode === "mock") {
      setCheckoutState({ status: "success", message: "Order placed and paid successfully!" });
      await refreshCart();
      return { ok: true, order };
    }

    setCheckoutState({ status: "redirecting", message: "Opening secure payment..." });
    try {
      const result = await payWithRazorpay(order, user);
      setCheckoutState({
        status: result.ok ? "success" : "error",
        message: result.message,
      });
      await refreshCart();
      return result;
    } catch (err) {
      setCheckoutState({ status: "error", message: err.message || "Payment could not be started." });
      await refreshCart();
      return { ok: false, message: err.message };
    }
  }, [user, refreshCart]);

  const resetCheckoutState = useCallback(() => setCheckoutState({ status: "idle", message: null }), []);

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        checkoutState,
        addToCart,
        updateQuantity,
        removeFromCart,
        checkout,
        resetCheckoutState,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}

export default CartContext;
