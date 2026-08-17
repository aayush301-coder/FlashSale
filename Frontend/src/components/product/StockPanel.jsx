import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import "./StockPanel.css";
import BuyButton from "./BuyButton";
import { useSale } from "../../context/SaleContext";
import { useAuth } from "../../context/AuthContext";

export default function StockPanel({ stockLeft, sold, totalStock, maxPerUser, percentage }) {
  const { placeOrder, purchaseState, resetPurchaseState, currentSale } = useSale();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [justPlaced, setJustPlaced] = useState(false);

  const maxSelectable = Math.max(1, Math.min(maxPerUser || 1, stockLeft || 1));
  const [quantity, setQuantity] = useState(1);

  // Keep the selected quantity valid if stock/limits change under the buyer's feet.
  useEffect(() => {
    setQuantity((q) => Math.min(Math.max(q, 1), maxSelectable));
  }, [maxSelectable]);

  const saleStatus = currentSale?.status;
  const saleHasEnded = saleStatus === "ended";
  const busy = purchaseState.status === "loading" || purchaseState.status === "redirecting";

  useEffect(() => {
    if (purchaseState.status === "success") {
      setJustPlaced(true);
      const t = setTimeout(() => {
        resetPurchaseState();
        setJustPlaced(false);
      }, 4000);
      return () => clearTimeout(t);
    }
    if (purchaseState.status === "error") {
      const t = setTimeout(() => resetPurchaseState(), 5000);
      return () => clearTimeout(t);
    }
  }, [purchaseState.status, resetPurchaseState]);

  async function handleBuy() {
    if (!isAuthenticated) {
      navigate("/login", { state: { redirectTo: "/" } });
      return;
    }
    await placeOrder(quantity);
  }

  let buttonStatus = "idle";
  if (stockLeft <= 0) buttonStatus = "soldout";
  else if (saleHasEnded) buttonStatus = "ended";
  else if (busy) buttonStatus = purchaseState.status;
  else if (justPlaced) buttonStatus = "success";
  else if (purchaseState.status === "error") buttonStatus = "error";

  const disabled = stockLeft <= 0 || saleHasEnded || busy;

  const showQuantityPicker = isAuthenticated && maxSelectable > 1 && stockLeft > 0 && !saleHasEnded;

  return (
    <div className="stock-panel">
      <h3 className="stock-heading">LIVE STOCK</h3>
      <div className="stock-count">{stockLeft}</div>
      <p className="stock-label">items left</p>
      <div className="stock-bar">
        <div className="stock-fill" style={{ width: `${percentage}%` }} />
      </div>
      <p className="sold-count">{sold.toLocaleString()} / {totalStock.toLocaleString()} sold</p>

      {showQuantityPicker && (
        <div className="quantity-picker" role="group" aria-label="Select quantity">
          <button
            type="button"
            className="quantity-btn"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1 || busy}
          >
            −
          </button>
          <span className="quantity-value">{quantity}</span>
          <button
            type="button"
            className="quantity-btn"
            onClick={() => setQuantity((q) => Math.min(maxSelectable, q + 1))}
            disabled={quantity >= maxSelectable || busy}
          >
            +
          </button>
        </div>
      )}

      <BuyButton status={buttonStatus} disabled={disabled} onClick={handleBuy} />
      {purchaseState.status === "error" && <p className="buy-feedback buy-feedback--error">{purchaseState.message}</p>}
      {justPlaced && <p className="buy-feedback buy-feedback--success">🎉 {purchaseState.message}</p>}
      <p className="max-per-user">
        {isAuthenticated ? `You can buy max ${maxPerUser} item${maxPerUser > 1 ? "s" : ""}` : "Sign in to purchase"}
      </p>
    </div>
  );
}
