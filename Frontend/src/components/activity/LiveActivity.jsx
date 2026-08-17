import { useState } from "react";
import "./LiveActivity.css";
import ActivityItem from "./ActivityItem";
import ActivityModal from "./ActivityModal";
import { useSale } from "../../context/SaleContext";

export default function LiveActivity() {
  const { activity, liveViewers } = useSale();
  const [showModal, setShowModal] = useState(false);
  const displayViewers = liveViewers > 0 ? liveViewers : 248;

  return (
    <>
      <div className="live-activity">
        <div className="activity-header">
          <span className="activity-dot" />
          LIVE ACTIVITY
          <span className="activity-viewers">⚡ {displayViewers} watching</span>
        </div>
        <div className="activity-list">
          {activity.map((item) => (
            <ActivityItem key={item.id} message={item.message} time={item.time} />
          ))}
        </div>
        <button className="view-all-btn" onClick={() => setShowModal(true)}>
          View all activity →
        </button>
      </div>

      <ActivityModal isOpen={showModal} onClose={() => setShowModal(false)} activity={activity} />
    </>
  );
}
