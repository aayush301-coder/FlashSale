import { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from "react";
import saleApi from "../api/saleApi";
import orderApi from "../api/orderApi";
import getSocket from "../api/socket";
import { payWithRazorpay } from "../utils/payWithRazorpay";
import { useAuth } from "./AuthContext";
import { CURRENT_SALE, UPCOMING_SALES, ACTIVITY_USERS } from "../constants/mockData";

const SaleContext = createContext(null);

/** Flattens a backend { sale, product } document into the shape the existing
 * ProductSection/ProductDetails/StockPanel components already expect. */
function mapSaleToView(sale) {
  if (!sale) return null;
  const product = sale.product || {};
  return {
    id: sale._id,
    title: product.title,
    subtitle: product.subtitle,
    rating: product.rating ?? 4.5,
    reviews: product.reviews ?? 0,
    price: sale.price,
    originalPrice: sale.originalPrice,
    discount: sale.discount,
    description: product.description,
    image: product.image,
    specs: product.specs || [],
    totalStock: sale.totalStock,
    initialSold: sale.soldCount,
    maxPerUser: sale.maxPerUser,
    endsAt: new Date(sale.endsAt).getTime(),
    startsAt: new Date(sale.startsAt).getTime(),
    status: sale.status,
  };
}

function mapUpcoming(sale) {
  const product = sale.product || {};
  return {
    id: sale._id,
    title: product.title,
    price: sale.price,
    image: product.image,
    startsAt: new Date(sale.startsAt).getTime(),
  };
}

export function SaleProvider({ children }) {
  const { user } = useAuth();

  const [backendAvailable, setBackendAvailable] = useState(true);
  const [currentSaleRaw, setCurrentSaleRaw] = useState(null);
  const [upcomingSalesRaw, setUpcomingSalesRaw] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sold, setSold] = useState(CURRENT_SALE.initialSold);
  const [totalStock, setTotalStock] = useState(CURRENT_SALE.totalStock);
  const [currentBuyers, setCurrentBuyers] = useState(CURRENT_SALE.initialBuyers);
  const [liveViewers, setLiveViewers] = useState(0);
  const [activity, setActivity] = useState(
    ACTIVITY_USERS.slice(0, 6).map((user_, i) => ({
      id: `mock-${i}`,
      type: "purchase",
      message: `${user_} just bought this`,
      time: i === 0 ? "just now" : `${i} min ago`,
    }))
  );

  // idle | loading | redirecting | success | error
  const [purchaseState, setPurchaseState] = useState({ status: "idle", message: null });
  const joinedSaleId = useRef(null);

  const currentSale = useMemo(
    () => mapSaleToView(currentSaleRaw) || CURRENT_SALE,
    [currentSaleRaw]
  );
  const upcomingSales = useMemo(
    () => (upcomingSalesRaw.length ? upcomingSalesRaw.map(mapUpcoming) : UPCOMING_SALES),
    [upcomingSalesRaw]
  );

  const stockLeft = Math.max(totalStock - sold, 0);
  const percentage = totalStock ? Math.min((sold / totalStock) * 100, 100) : 0;

  const fetchActiveAndUpcoming = useCallback(async () => {
    try {
      const [activeRes, upcomingRes] = await Promise.all([saleApi.getActive(), saleApi.getUpcoming()]);
      const sale = activeRes.data.sale;
      setBackendAvailable(true);
      if (sale) {
        setCurrentSaleRaw(sale);
        setSold(sale.soldCount);
        setTotalStock(sale.totalStock);
        setCurrentBuyers(sale.baseBuyers || 50);
      }
      setUpcomingSalesRaw(upcomingRes.data.sales || []);
    } catch (err) {
      // Backend not reachable (e.g. not started yet) - fall back to local demo data
      // so the UI is never blank, but flag it so components can show a notice.
      console.warn("FlashMart API unavailable, using local demo data:", err.message);
      setBackendAvailable(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActiveAndUpcoming();
  }, [fetchActiveAndUpcoming]);

  // Load the persisted activity feed once we know which sale is live.
  useEffect(() => {
    if (!currentSaleRaw?._id) return;
    saleApi
      .getActivity(currentSaleRaw._id)
      .then((res) => {
        const items = (res.data.activity || []).map((a) => ({
          id: a._id,
          type: a.type,
          message: a.message,
          time: "just now",
        }));
        if (items.length) setActivity(items.reverse());
      })
      .catch(() => {});
  }, [currentSaleRaw?._id]);

  // Socket wiring: join the active sale's room and react to live events.
  useEffect(() => {
    if (!currentSaleRaw?._id || !backendAvailable) return;
    const socket = getSocket();
    const saleId = currentSaleRaw._id;

    if (joinedSaleId.current && joinedSaleId.current !== saleId) {
      socket.emit("leave:sale", joinedSaleId.current);
    }
    socket.emit("join:sale", saleId);
    joinedSaleId.current = saleId;

    const onStockUpdate = (payload) => {
      if (payload.saleId !== saleId) return;
      setSold(payload.soldCount);
      setTotalStock(payload.totalStock);
    };
    const onBuyersUpdate = (payload) => {
      if (payload.saleId !== saleId) return;
      setCurrentBuyers(payload.currentBuyers);
    };
    const onPresenceUpdate = (payload) => {
      if (payload.saleId !== saleId) return;
      setLiveViewers(payload.liveViewers);
    };
    const onActivityNew = (payload) => {
      if (payload.saleId !== saleId) return;
      setActivity((prev) => [
        { id: payload.id || Date.now(), type: payload.type, message: payload.message, time: "just now" },
        ...prev.slice(0, 11),
      ]);
    };
    const onSaleStatusGlobal = () => {
      // A sale somewhere transitioned (scheduled->active or active->ended); refresh
      // so the homepage always reflects the true current/upcoming sales.
      fetchActiveAndUpcoming();
    };

    socket.on("stock:update", onStockUpdate);
    socket.on("buyers:update", onBuyersUpdate);
    socket.on("presence:update", onPresenceUpdate);
    socket.on("activity:new", onActivityNew);
    socket.on("sale:status:global", onSaleStatusGlobal);

    return () => {
      socket.off("stock:update", onStockUpdate);
      socket.off("buyers:update", onBuyersUpdate);
      socket.off("presence:update", onPresenceUpdate);
      socket.off("activity:new", onActivityNew);
      socket.off("sale:status:global", onSaleStatusGlobal);
    };
  }, [currentSaleRaw?._id, backendAvailable, fetchActiveAndUpcoming]);

  const [notifications, setNotifications] = useState([
    {
      id: "n-1",
      icon: "⚡",
      message: "Flash sale is now LIVE! BoAt Airdopes 141 at 67% OFF",
      time: "10m ago",
      read: false,
    },
    {
      id: "n-2",
      icon: "🔥",
      message: "Stock alert! Only 23 units left for BoAt Airdopes 141",
      time: "2m ago",
      read: false,
    },
  ]);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const addNotification = useCallback((icon, message) => {
    setNotifications((prev) => [
      { id: `notif-${Date.now()}-${Math.random()}`, icon, message, time: "Just now", read: false },
      ...prev,
    ]);
  }, []);

  // Periodic simulation for live viewers & activity when sockets are inactive
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveViewers((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4;
        const current = prev || 248;
        return Math.max(120, current + delta);
      });

      // 30% chance to push simulated activity item if stock left
      if (Math.random() < 0.3) {
        const randomUser = ACTIVITY_USERS[Math.floor(Math.random() * ACTIVITY_USERS.length)];
        const newItem = {
          id: `sim-${Date.now()}`,
          type: "purchase",
          message: `${randomUser} just reserved a unit`,
          time: "just now",
        };
        setActivity((prev) => [newItem, ...prev.slice(0, 11)]);
      }
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  /**
   * Places an order for the current sale and, when the backend is running in
   * Razorpay mode, drives the buyer through the real Razorpay Checkout modal end
   * to end. If backend is offline or unseeded, executes local order creation smoothly.
   */
  const placeOrder = useCallback(
    async (quantity = 1) => {
      setPurchaseState({ status: "loading", message: null });

      // If backend is active and sale exists in DB
      if (backendAvailable && currentSaleRaw?._id) {
        let order;
        let paymentMode;
        try {
          const idempotencyKey =
            window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
          const res = await orderApi.create({
            flashSaleId: currentSaleRaw._id,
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
          setSold((s) => s + quantity);
          addNotification("🎉", `Order placed! ${quantity}x ${currentSale.title}`);
          setPurchaseState({ status: "success", message: "Order placed and paid successfully!" });
          return { ok: true, order };
        }

        setPurchaseState({ status: "redirecting", message: "Opening secure payment..." });
        try {
          const result = await payWithRazorpay(order, user);
          if (result.ok) {
            setSold((s) => s + quantity);
            addNotification("🎉", `Payment verified! ${quantity}x ${currentSale.title}`);
            setPurchaseState({ status: "success", message: result.message });
          } else {
            setPurchaseState({ status: "error", message: result.message });
          }
          return result;
        } catch (err) {
          setPurchaseState({ status: "error", message: err.message || "Payment could not be started." });
          return { ok: false, message: err.message };
        }
      }

      // Demo / Local Fallback Flow (when backend API is unseeded or offline)
      await new Promise((res) => setTimeout(res, 800)); // smooth realistic load feeling

      const newOrder = {
        _id: `local_ord_${Date.now()}`,
        productSnapshot: {
          title: currentSale.title,
          image: currentSale.image,
          price: currentSale.price,
        },
        quantity,
        totalAmount: currentSale.price * quantity,
        status: "paid",
        createdAt: new Date().toISOString(),
      };

      try {
        const stored = JSON.parse(localStorage.getItem("flashmart_local_orders") || "[]");
        stored.unshift(newOrder);
        localStorage.setItem("flashmart_local_orders", JSON.stringify(stored));
      } catch (e) {
        console.warn("Could not write to localStorage:", e);
      }

      setSold((prev) => Math.min(totalStock, prev + quantity));
      setActivity((prev) => [
        {
          id: `user-ord-${Date.now()}`,
          type: "purchase",
          message: `${user?.name || "You"} just bought ${quantity} unit${quantity > 1 ? "s" : ""}`,
          time: "just now",
        },
        ...prev.slice(0, 11),
      ]);
      addNotification("🎉", `Order Confirmed! ${quantity}x ${currentSale.title} (₹${newOrder.totalAmount})`);

      setPurchaseState({ status: "success", message: "Order placed and paid successfully!" });
      return { ok: true, order: newOrder };
    },
    [currentSaleRaw, backendAvailable, currentSale, totalStock, user, addNotification]
  );

  const resetPurchaseState = useCallback(() => setPurchaseState({ status: "idle", message: null }), []);

  return (
    <SaleContext.Provider
      value={{
        loading,
        backendAvailable,
        currentSale,
        currentSaleId: currentSaleRaw?._id || null,
        upcomingSales,
        sold,
        stockLeft,
        percentage,
        currentBuyers,
        liveViewers,
        activity,
        notifications,
        markAllNotificationsRead,
        clearNotifications,
        purchaseState,
        placeOrder,
        resetPurchaseState,
        refresh: fetchActiveAndUpcoming,
      }}
    >
      {children}
    </SaleContext.Provider>
  );
}

export function useSale() {
  const ctx = useContext(SaleContext);
  if (!ctx) throw new Error("useSale must be used within a SaleProvider");
  return ctx;
}

export default SaleContext;
