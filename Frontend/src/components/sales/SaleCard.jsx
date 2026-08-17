import "./SaleCard.css";
import useTimer from "../../hooks/useTimer";

export default function SaleCard({ sale }) {
  const { hours, minutes, seconds } = useTimer(sale.startsAt);

  return (
    <div className="sale-card">
      <div className="sale-starts">
        <span className="starts-label">Starts in</span>
        <div className="starts-timer">
          <div className="starts-block">
            <span className="starts-value">{hours}</span>
            <span className="starts-unit">HRS</span>
          </div>
          <span className="starts-sep">:</span>
          <div className="starts-block">
            <span className="starts-value">{minutes}</span>
            <span className="starts-unit">MINS</span>
          </div>
          <span className="starts-sep">:</span>
          <div className="starts-block">
            <span className="starts-value">{seconds}</span>
            <span className="starts-unit">SECS</span>
          </div>
        </div>
      </div>
      <img src={sale.image} alt={sale.title} className="sale-img" />
      <p className="sale-title">{sale.title}</p>
      <p className="sale-price">At ₹{sale.price.toLocaleString()}</p>
    </div>
  );
}
