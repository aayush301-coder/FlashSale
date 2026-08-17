import "./ProductDetails.css";

const SPEC_ICONS = {
  audio: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M11 5L6 9H2v6h4l5 4V5z" />
    </svg>
  ),
  bluetooth: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <polyline points="6.5 6.5 17.5 17.5 12 23 12 1 17.5 6.5 6.5 17.5" />
    </svg>
  ),
  battery: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="6" width="18" height="12" rx="2" />
      <line x1="23" y1="13" x2="23" y2="11" />
    </svg>
  ),
  water: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  ),
};

function Stars({ rating }) {
  return (
    <span className="stars">
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          className="star"
          style={{
            opacity: n <= Math.floor(rating) ? 1 : n - 0.5 <= rating ? 0.5 : 0.2,
          }}
        >★</span>
      ))}
    </span>
  );
}

export default function ProductDetails({
  title, subtitle, rating, reviews,
  price, originalPrice, discount, description, specs,
}) {
  return (
    <div className="product-details">
      <div>
        <h1 className="product-title">{title}</h1>
        <p className="product-subtitle">{subtitle}</p>
      </div>

      <div className="product-rating">
        <Stars rating={rating} />
        <span className="rating-value">{rating}</span>
        <span className="rating-reviews">({reviews} reviews)</span>
      </div>

      <div className="product-price">
        <span className="price-current">₹{price.toLocaleString()}</span>
        <span className="price-original">₹{originalPrice.toLocaleString()}</span>
        <span className="price-badge">{discount}% OFF</span>
      </div>

      <p className="product-description">{description}</p>

      <div className="product-specs">
        {specs.map(spec => (
          <div key={spec.label} className="spec-item">
            <div className="spec-icon">{SPEC_ICONS[spec.icon]}</div>
            <span className="spec-label">{spec.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
