import "./ProductDisplay.css";

export default function ProductDisplay({ image }) {
  return (
    <div className="product-display">
      <div className="live-badge">
        <span className="live-dot" />
        Live
      </div>
      <img src={image} alt="Product" className="product-img" />
    </div>
  );
}
