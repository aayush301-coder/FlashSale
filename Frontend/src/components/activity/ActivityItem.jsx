import "./ActivityItem.css";

const COLORS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#22c55e,#16a34a)",
  "linear-gradient(135deg,#3b82f6,#6366f1)",
  "linear-gradient(135deg,#ec4899,#ef4444)",
];

export default function ActivityItem({ message, time }) {
  const initial = (message || "?").trim()[0]?.toUpperCase() || "•";
  const bg = COLORS[initial.charCodeAt(0) % COLORS.length];
  return (
    <div className="activity-item">
      <div className="activity-avatar" style={{ background: bg }}>{initial}</div>
      <div className="activity-info">
        <span className="activity-action">{message}</span>
      </div>
      <span className="activity-time">{time}</span>
    </div>
  );
}
