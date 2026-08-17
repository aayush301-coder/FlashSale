import "./BuyButton.css";

const LABELS = {
  idle: "BUY NOW",
  loading: "RESERVING STOCK...",
  redirecting: "OPENING PAYMENT...",
  success: "ORDER PLACED ✓",
  error: "TRY AGAIN",
  soldout: "SOLD OUT",
  ended: "SALE ENDED",
};

const SPINNER_STATUSES = new Set(["loading", "redirecting"]);

export default function BuyButton({ status = "idle", disabled, onClick }) {
  return (
    <button className={`buy-button buy-button--${status}`} onClick={onClick} disabled={disabled}>
      {SPINNER_STATUSES.has(status) ? (
        <span className="buy-spinner" aria-hidden="true" />
      ) : (
        <svg viewBox="0 0 24 24" fill="currentColor" className="buy-icon">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      )}
      {LABELS[status] || LABELS.idle}
    </button>
  );
}
