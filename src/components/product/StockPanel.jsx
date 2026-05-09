import "./StockPanel.css";
import BuyButton from "./BuyButton";

export default function StockPanel({ stockLeft, sold, totalStock, maxPerUser, percentage }) {
  return (
    <div className="stock-panel">
      <h3 className="stock-heading">LIVE STOCK</h3>
      <div className="stock-count">{stockLeft}</div>
      <p className="stock-label">items left</p>
      <div className="stock-bar">
        <div className="stock-fill" style={{ width: `${percentage}%` }} />
      </div>
      <p className="sold-count">{sold.toLocaleString()} / {totalStock.toLocaleString()} sold</p>
      <BuyButton />
      <p className="max-per-user">You can buy max {maxPerUser} item</p>
    </div>
  );
}