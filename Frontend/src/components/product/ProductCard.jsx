import { Link } from "react-router";
import { useState } from "react";
import { useCart } from "../../context/CartContext";
import "./ProductCard.css";

export default function ProductCard({ product }) {
  const id = product._id || product.id;
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const discount =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  async function handleAddToCart(e) {
    e.preventDefault();
    e.stopPropagation();
    const result = await addToCart(product, 1);
    if (result.ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  }

  return (
    <Link to={`/product/${id}`} className="product-card">
      <div className="product-card-img-wrap">
        <img src={product.image} alt={product.title} className="product-card-img" />
        {discount > 0 && <span className="product-card-badge">{discount}% OFF</span>}
        {product.stock <= 0 && <span className="product-card-outofstock">Out of stock</span>}
      </div>
      <div className="product-card-body">
        <p className="product-card-category">{product.category}</p>
        <h3 className="product-card-title">{product.title}</h3>
        <p className="product-card-subtitle">{product.subtitle}</p>
        <div className="product-card-price">
          <span className="product-card-price-current">₹{Number(product.price || 0).toLocaleString()}</span>
          {product.originalPrice > product.price && (
            <span className="product-card-price-original">₹{Number(product.originalPrice).toLocaleString()}</span>
          )}
        </div>
        {product.stock > 0 && (
          <button className="product-card-add-btn" onClick={handleAddToCart}>
            {added ? "Added ✓" : "Add to Cart"}
          </button>
        )}
      </div>
    </Link>
  );
}
