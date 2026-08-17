import "./FlashBanner.css";
import useTimer from "../hooks/useTimer";
import { useSale } from "../context/SaleContext";

export default function FlashBanner() {
  const { currentSale } = useSale();
  const { hours, minutes, seconds } = useTimer(currentSale.endsAt);

  return (
    <div className="flash-banner">
      <div className="flash-left">
        <svg viewBox="0 0 24 24" fill="currentColor" className="flash-icon">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
        <span className="flash-title">FLASH SALE LIVE NOW</span>
      </div>

      <p className="flash-desc">Hurry up! Limited stock. First come, first served.</p>

      <div className="flash-timer">
        <span className="timer-label">Sale ends in</span>
        <div className="timer-blocks">
          <div className="timer-block">
            <span className="timer-value">{hours}</span>
            <span className="timer-unit">HRS</span>
          </div>
          <span className="timer-sep">:</span>
          <div className="timer-block">
            <span className="timer-value">{minutes}</span>
            <span className="timer-unit">MINS</span>
          </div>
          <span className="timer-sep">:</span>
          <div className="timer-block">
            <span className="timer-value">{seconds}</span>
            <span className="timer-unit">SECS</span>
          </div>
        </div>
      </div>
    </div>
  );
}
