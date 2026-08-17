import "./StatsBar.css";

export default function StatsBar({ totalStock, sold, currentBuyers }) {
  return (
    <div className="stats-bar">
      <div className="stat-item">
        <span className="stat-label">Total Stock</span>
        <div className="stat-value">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="stat-icon">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
            <line x1="3" y1="6" x2="21" y2="6" />
          </svg>
          {totalStock.toLocaleString()}
        </div>
        <span className="stat-unit">units</span>
      </div>

      <div className="stat-divider" />

      <div className="stat-item">
        <span className="stat-label">Sold</span>
        <div className="stat-value">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="stat-icon">
            <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 001.96-1.61L23 6H6" />
          </svg>
          {sold.toLocaleString()}
        </div>
        <span className="stat-unit">units</span>
      </div>

      <div className="stat-divider" />

      <div className="stat-item">
        <span className="stat-label">Current Buyers</span>
        <div className="stat-value">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="stat-icon">
            <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
          </svg>
          {currentBuyers.toLocaleString()}
        </div>
        <span className="stat-unit">active now</span>
      </div>
    </div>
  );
}
