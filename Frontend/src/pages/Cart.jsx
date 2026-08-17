import { Link, useNavigate } from "react-router";
import { useEffect } from "react";
import Navbar from "../components/Navbar";
import { useCart } from "../context/CartContext";
import "./Cart.css";

export default function Cart() {
  const { cart, loading, checkoutState, updateQuantity, removeFromCart, checkout, resetCheckoutState } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    resetCheckoutState();
  }, [resetCheckoutState]);

  const busy = checkoutState.status === "loading" || checkoutState.status === "redirecting";

  async function handleCheckout() {
    await checkout();
  }

  return (
    <div className="cart-page">
      <Navbar />
      <div className="cart-wrap">
        <h1 className="cart-title">Your Cart</h1>

        {loading && cart.items.length === 0 && <p className="cart-status">Loading your cart...</p>}

        {!loading && cart.items.length === 0 && checkoutState.status !== "success" && (
          <div className="cart-empty">
            <p>Your cart is empty.</p>
            <Link to="/shop" className="cart-empty-link">
              Browse products →
            </Link>
          </div>
        )}

        {checkoutState.status === "success" && (
          <div className="cart-feedback cart-feedback--success">
            🎉 {checkoutState.message} <Link to="/orders">View orders →</Link>
          </div>
        )}

        {cart.items.length > 0 && (
          <>
            <div className="cart-items">
              {cart.items.map(({ product, quantity, lineTotal }) => (
                <div className="cart-item" key={product._id}>
                  <img src={product.image} alt={product.title} className="cart-item-img" />
                  <div className="cart-item-info">
                    <p className="cart-item-category">{product.category}</p>
                    <h3 className="cart-item-title">{product.title}</h3>
                    <p className="cart-item-price">₹{Number(product.price || 0).toLocaleString()} each</p>
                  </div>
                  <div className="cart-item-qty">
                    <button
                      onClick={() => updateQuantity(product._id, Math.max(1, quantity - 1))}
                      disabled={quantity <= 1 || busy}
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      onClick={() => updateQuantity(product._id, Math.min(product.stock, quantity + 1))}
                      disabled={quantity >= product.stock || busy}
                    >
                      +
                    </button>
                  </div>
                  <div className="cart-item-total">₹{Number(lineTotal).toLocaleString()}</div>
                  <button className="cart-item-remove" onClick={() => removeFromCart(product._id)} disabled={busy}>
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Total items</span>
                <span>{cart.totalItems}</span>
              </div>
              <div className="cart-summary-row cart-summary-row--total">
                <span>Total amount</span>
                <span>₹{Number(cart.totalAmount).toLocaleString()}</span>
              </div>
              <button className="cart-checkout-btn" onClick={handleCheckout} disabled={busy}>
                {checkoutState.status === "loading" && "PLACING ORDER..."}
                {checkoutState.status === "redirecting" && "OPENING PAYMENT..."}
                {(checkoutState.status === "idle" || checkoutState.status === "error") && "CHECKOUT"}
              </button>
              {checkoutState.status === "error" && (
                <p className="cart-feedback cart-feedback--error">{checkoutState.message}</p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
