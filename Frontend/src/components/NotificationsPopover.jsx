import "./NotificationsPopover.css";

export default function NotificationsPopover({ notifications, onMarkAllRead, onClearAll, onSelect }) {
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="notifications-popover">
      <div className="notifications-header">
        <div className="notifications-title">
          Notifications
          {unreadCount > 0 && <span className="notifications-badge-count">{unreadCount}</span>}
        </div>
        <div className="notifications-actions">
          {unreadCount > 0 && (
            <button className="notifications-btn-action" onClick={onMarkAllRead}>
              Mark all read
            </button>
          )}
          {notifications.length > 0 && (
            <button className="notifications-btn-action" onClick={onClearAll}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="notifications-empty">No notifications right now.</div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`notification-item ${!item.read ? "unread" : ""}`}
              onClick={() => onSelect(item.id)}
            >
              <div className="notification-icon">{item.icon || "⚡"}</div>
              <div className="notification-content">
                <p className="notification-msg">{item.message}</p>
                <span className="notification-time">{item.time || "Just now"}</span>
              </div>
              {!item.read && <div className="notification-unread-dot" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
