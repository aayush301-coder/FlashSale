import "./BuyButton.css";

export default function BuyButton({ onClick }) {
  return (
    <button className="buy-button" onClick={onClick}>
      <svg viewBox="0 0 24 24" fill="currentColor" className="buy-icon">
        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
      </svg>
      BUY NOW
    </button>
  );
}