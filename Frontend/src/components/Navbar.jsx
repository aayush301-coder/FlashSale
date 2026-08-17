import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import "./Navbar.css";
import { NAV_TABS } from "../constants/mockData";
import { useAuth } from "../context/AuthContext";
import { useSale } from "../context/SaleContext";
import { useCart } from "../context/CartContext";
import NotificationsPopover from "./NotificationsPopover";
import HowItWorksModal from "./HowItWorksModal";

export default function Navbar() {
  const [activeTab, setActiveTab] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [howModalOpen, setHowModalOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");

  const { user, isAuthenticated, logout } = useAuth();
  const { notifications, markAllNotificationsRead, clearNotifications } = useSale();
  const { cart } = useCart();

  const navigate = useNavigate();
  const location = useLocation();

  const menuRef = useRef(null);
  const bellRef = useRef(null);

  const unreadCount = notifications ? notifications.filter((n) => !n.read).length : 0;

  useEffect(() => {
    function onClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (bellRef.current && !bellRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleTabClick(tabId) {
    setActiveTab(tabId);

    if (tabId === "how") {
      setHowModalOpen(true);
      return;
    }

    if (tabId === "shop") {
      navigate("/shop");
      return;
    }

    const targetMap = {
      all: "product-section",
      upcoming: "upcoming-sales",
      past: "past-sales",
    };

    const targetId = targetMap[tabId];
    if (!targetId) return;

    if (location.pathname !== "/") {
      navigate("/", { replace: false });
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const query = searchInput.trim();
    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  }

  return (
    <>
      <nav className="navbar">
        <Link to="/" className="nav-logo">
          <svg viewBox="0 0 24 24" fill="var(--yellow)" className="nav-logo-icon">
            <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
          </svg>
          <span className="nav-logo-text">
            <span className="logo-flash">Flash</span>
            <span className="logo-mart">Mart</span>
          </span>
        </Link>

        <div className="nav-tabs">
          {NAV_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`nav-tab ${activeTab === tab.id ? "active" : ""}`}
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form className="nav-search" onSubmit={handleSearchSubmit}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="nav-search-icon">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search clothes, laptops, mobiles..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </form>

        <div className="nav-right">
          <Link to="/cart" className="nav-cart">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="cart-svg">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cart.totalItems > 0 && <span className="cart-badge">{cart.totalItems}</span>}
          </Link>

          <div className="nav-bell" ref={bellRef} onClick={() => setNotifOpen((o) => !o)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="bell-svg">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}

            {notifOpen && (
              <NotificationsPopover
                notifications={notifications}
                onMarkAllRead={markAllNotificationsRead}
                onClearAll={clearNotifications}
                onSelect={markAllNotificationsRead}
              />
            )}
          </div>

          {isAuthenticated ? (
            <div className="nav-user" ref={menuRef} onClick={() => setMenuOpen((o) => !o)}>
              <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>
              <span className="user-name">{user?.name}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="caret-svg">
                <polyline points="6 9 12 15 18 9" />
              </svg>

              {menuOpen && (
                <div className="nav-dropdown">
                  <button onClick={() => navigate("/orders")}>My Orders</button>
                  <button
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="nav-auth">
              <Link to="/login" className="nav-auth-btn nav-auth-btn--ghost">
                Log in
              </Link>
              <Link to="/register" className="nav-auth-btn nav-auth-btn--filled">
                Sign up
              </Link>
            </div>
          )}
        </div>
      </nav>

      <HowItWorksModal isOpen={howModalOpen} onClose={() => setHowModalOpen(false)} />
    </>
  );
}

