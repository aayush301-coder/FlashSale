import "./ActivityItem.css";

const COLORS = [
  "linear-gradient(135deg,#6366f1,#8b5cf6)",
  "linear-gradient(135deg,#f59e0b,#ef4444)",
  "linear-gradient(135deg,#22c55e,#16a34a)",
  "linear-gradient(135deg,#3b82f6,#6366f1)",
  "linear-gradient(135deg,#ec4899,#ef4444)",
];

export default function ActivityItem({ user, time }) {
  const bg = COLORS[user.charCodeAt(0) % COLORS.length];
  return (
    <div className="activity-item">
      <div className="activity-avatar" style={{ background: bg }}>{user[0]}</div>
      <div className="activity-info">
        <span className="activity-user">{user}</span>
        <span className="activity-action">purchased 1 item</span>
      </div>
      <span className="activity-time">{time}</span>
    </div>
  );
}