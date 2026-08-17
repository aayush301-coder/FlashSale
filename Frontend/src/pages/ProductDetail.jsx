import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import Navbar from "../components/Navbar";
import productApi from "../api/productApi";
import useBuyNow from "../hooks/useBuyNow";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import "./ProductDetail.css";

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { buyNow, purchaseState, resetPurchaseState } = useBuyNow();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    productApi
      .getById(id)
      .then((res) => {
        setProduct(res.data.product);
        setQuantity(1);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    resetPurchaseState();
  }, [id, resetPurchaseState]);

  async function handleBuy() {
    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: `/product/${id}` } });
      return;
    }
    await buyNow(product, quantity);
  }

  async function handleAddToCart() {
    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: `/product/${id}` } });
      return;
    }
    const result = await addToCart(product, quantity);
    if (result.ok) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 1800);
    }
  }

  if (loading) {
    return (
      <div className="product-detail-page">
        <Navbar />
        <p className="product-detail-status">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-page">
        <Navbar />
        <p className="product-detail-status">{error || "Product not found."}</p>
        <div style={{ textAlign: "center" }}>
          <Link to="/shop" className="product-detail-back">
            ← Back to shop
          </Link>
        </div>
      </div>
    );
  }

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const maxSelectable = Math.max(1, Math.min(10, product.stock || 0));
  const outOfStock = (product.stock || 0) <= 0;
  const busy = purchaseState.status === "loading" || purchaseState.status === "redirecting";

  let buttonLabel = "BUY NOW";
  if (outOfStock) buttonLabel = "OUT OF STOCK";
  else if (purchaseState.status === "loading") buttonLabel = "PLACING ORDER...";
  else if (purchaseState.status === "redirecting") buttonLabel = "OPENING PAYMENT...";
  else if (purchaseState.status === "success") buttonLabel = "ORDER PLACED ✓";

  return (
    <div className="product-detail-page">
      <Navbar />
      <div className="product-detail-wrap">
        <Link to="/shop" className="product-detail-back">
          ← Back to shop
        </Link>

        <div className="product-detail-grid">
          <div className="product-detail-img-wrap">
            <img src={product.image} alt={product.title} className="product-detail-img" />
          </div>

          <div className="product-detail-info">
            <p className="product-detail-category">{product.category}</p>
            <h1 className="product-detail-title">{product.title}</h1>
            <p className="product-detail-subtitle">{product.subtitle}</p>

            <div className="product-detail-rating">
              <span className="product-detail-rating-badge">★ {product.rating}</span>
              <span className="product-detail-reviews">({product.reviews} reviews)</span>
            </div>

            <div className="product-detail-price">
              <span className="product-detail-price-current">₹{Number(product.price || 0).toLocaleString()}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="product-detail-price-original">₹{Number(product.originalPrice).toLocaleString()}</span>
                  <span className="product-detail-price-badge">{discount}% OFF</span>
                </>
              )}
            </div>

            <p className="product-detail-description">{product.description}</p>

            {product.specs?.length > 0 && (
              <div className="product-detail-specs">
                {product.specs.map((spec) => (
                  <span key={spec.label} className="product-detail-spec-chip">
                    {spec.label}
                  </span>
                ))}
              </div>
            )}

            <p className="product-detail-stock">
              {outOfStock ? "Currently out of stock" : `${product.stock} in stock`}
            </p>

            {!outOfStock && (
              <div className="product-detail-quantity" role="group" aria-label="Select quantity">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1 || busy}
                >
                  −
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
                  disabled={quantity >= maxSelectable || busy}
                >
                  +
                </button>
              </div>
            )}

            <div className="product-detail-actions">
              <button
                className={`product-detail-buy-btn product-detail-buy-btn--${purchaseState.status}`}
                onClick={handleBuy}
                disabled={outOfStock || busy}
              >
                {buttonLabel}
              </button>

              {!outOfStock && (
                <button className="product-detail-cart-btn" onClick={handleAddToCart} disabled={busy}>
                  {addedToCart ? "Added to Cart ✓" : "Add to Cart"}
                </button>
              )}
            </div>

            {purchaseState.status === "error" && (
              <p className="product-detail-feedback product-detail-feedback--error">{purchaseState.message}</p>
            )}
            {purchaseState.status === "success" && (
              <p className="product-detail-feedback product-detail-feedback--success">
                🎉 {purchaseState.message} <Link to="/orders">View orders →</Link>
              </p>
            )}
            {!isAuthenticated && <p className="product-detail-signin-note">Sign in to purchase this item.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
