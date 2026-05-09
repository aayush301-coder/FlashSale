import { useState } from "react";
import "./Navbar.css";
import { NAV_TABS, USER } from "../constants/mockData";

export default function Navbar() {
  const [activeTab, setActiveTab] = useState("all");

  return (
    <nav className="navbar">
      <div className="nav-logo">
        <svg viewBox="0 0 24 24" fill="var(--yellow)" className="nav-logo-icon">
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
        <span className="nav-logo-text">
          <span className="logo-flash">Flash</span>
          <span className="logo-mart">Mart</span>
        </span>
      </div>

      <div className="nav-tabs">
        {NAV_TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="nav-right">
        <div className="nav-bell">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="bell-svg">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          {USER.notifications > 0 && (
            <span className="bell-badge">{USER.notifications}</span>
          )}
        </div>
        <div className="nav-user">
          <div className="user-avatar">{USER.name[0]}</div>
          <span className="user-name">{USER.name}</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="caret-svg">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </div>
    </nav>
  );
}