import "./LiveActivity.css";
import ActivityItem from "./ActivityItem";
import useLiveActivity from "../../hooks/useLiveActivity";

export default function LiveActivity() {
  const activity = useLiveActivity();

  return (
    <div className="live-activity">
      <div className="activity-header">
        <span className="activity-dot" />
        LIVE ACTIVITY
      </div>
      <div className="activity-list">
        {activity.map(item => (
          <ActivityItem key={item.id} user={item.user} time={item.time} />
        ))}
      </div>
      <button className="view-all-btn">View all activity →</button>
    </div>
  );
}