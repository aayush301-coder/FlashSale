import { useEffect, useState } from "react";
import { Link } from "react-router";
import Navbar from "../components/Navbar";
import orderApi from "../api/orderApi";
import "./Orders.css";

const STATUS_LABEL = {
  paid: "Paid",
  pending: "Payment pending",
  failed: "Payment failed",
  cancelled: "Cancelled",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  async function load() {
    setLoading(true);
    let apiOrders = [];
    try {
      const res = await orderApi.myOrders();
      apiOrders = res.data?.orders || [];
      setError(null);
    } catch {
      // Backend api offline or unauthenticated; fallback to local stored orders
    }

    let localOrders = [];
    try {
      localOrders = JSON.parse(localStorage.getItem("flashmart_local_orders") || "[]");
    } catch (e) {
      console.warn("Could not read local orders:", e);
    }

    // Combine backend and local orders deduplicating by _id
    const combined = [...apiOrders];
    for (const lo of localOrders) {
      if (!combined.some((o) => o._id === lo._id)) {
        combined.push(lo);
      }
    }
    setOrders(combined);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCancel(id) {
    setCancellingId(id);
    try {
      await orderApi.cancel(id);
    } catch {
      // If local order
      const localOrders = JSON.parse(localStorage.getItem("flashmart_local_orders") || "[]");
      const updated = localOrders.map((o) => (o._id === id ? { ...o, status: "cancelled" } : o));
      localStorage.setItem("flashmart_local_orders", JSON.stringify(updated));
    } finally {
      await load();
      setCancellingId(null);
    }
  }

  return (
    <div className="orders-page">
      <Navbar />
      <div className="orders-wrap">
        <h1 className="orders-title">My Orders</h1>

        {loading && <p className="orders-empty">Loading your orders...</p>}
        {!loading && error && <p className="orders-error">{error}</p>}

        {!loading && !error && orders.length === 0 && (
          <div className="orders-empty-card">
            <p>You haven't placed any orders yet.</p>
            <Link to="/" className="orders-shop-link">Browse the live flash sale →</Link>
          </div>
        )}

        <div className="orders-list">
          {orders.map((order) => (
            <div className="order-card" key={order._id}>
              {order.orderType === "cart" ? (
                <div className="order-cart-thumbs">
                  {order.items?.slice(0, 4).map((item, idx) => (
                    <img
                      key={idx}
                      src={item.productSnapshot?.image || item.product?.image}
                      alt={item.productSnapshot?.title}
                      className="order-cart-thumb"
                    />
                  ))}
                </div>
              ) : (
                <img
                  src={order.productSnapshot?.image || order.product?.image}
                  alt={order.productSnapshot?.title}
                  className="order-img"
                />
              )}
              <div className="order-info">
                {order.orderType === "cart" ? (
                  <>
                    <p className="order-title">
                      {order.items?.length} item{order.items?.length === 1 ? "" : "s"} ·{" "}
                      {order.items?.map((i) => i.productSnapshot?.title || i.product?.title).join(", ")}
                    </p>
                    <p className="order-meta">
                      Qty {order.items?.reduce((sum, i) => sum + i.quantity, 0)} · ₹
                      {order.totalAmount?.toLocaleString()}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="order-title">{order.productSnapshot?.title || order.product?.title}</p>
                    <p className="order-meta">
                      Qty {order.quantity} · ₹{order.totalAmount?.toLocaleString()}
                    </p>
                  </>
                )}
                <p className="order-date">{new Date(order.createdAt).toLocaleString()}</p>
              </div>
              <div className="order-right">
                <span className={`order-status order-status--${order.status}`}>
                  {STATUS_LABEL[order.status] || order.status}
                </span>
                {order.status === "pending" && (
                  <button
                    className="order-cancel-btn"
                    disabled={cancellingId === order._id}
                    onClick={() => handleCancel(order._id)}
                  >
                    {cancellingId === order._id ? "Cancelling..." : "Cancel"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
