import "./ActivityModal.css";

export default function ActivityModal({ isOpen, onClose, activity }) {
  if (!isOpen) return null;

  return (
    <div className="activity-modal-overlay" onClick={onClose}>
      <div className="activity-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="activity-modal-header">
          <div className="activity-modal-title">
            <span className="activity-dot" />
            Live Flash Sale Activity Log
          </div>
          <button className="activity-modal-close" onClick={onClose}>
            ✕
          </button>
        </div>
        <div className="activity-modal-body">
          <div className="activity-modal-list">
            {activity && activity.length > 0 ? (
              activity.map((item) => (
                <div className="activity-modal-item" key={item.id}>
                  <div className="activity-modal-item-msg">
                    <span>🛒</span>
                    <span>{item.message}</span>
                  </div>
                  <span className="activity-modal-item-time">{item.time || "Just now"}</span>
                </div>
              ))
            ) : (
              <p style={{ color: "rgba(255,255,255,0.5)", textAlign: "center", padding: "20px" }}>
                No recent activity recorded yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
