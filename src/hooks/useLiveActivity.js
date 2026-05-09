import { useState, useEffect } from "react";
import { ACTIVITY_USERS } from "../constants/mockData";

export default function useLiveActivity() {
  const [activity, setActivity] = useState(
    ACTIVITY_USERS.map((user, i) => ({
      id: i,
      user,
      time: i === 0 ? "just now" : `${i} sec ago`,
    }))
  );

  useEffect(() => {
    const interval = setInterval(() => {
      const user = ACTIVITY_USERS[Math.floor(Math.random() * ACTIVITY_USERS.length)];
      setActivity(prev => [
        { id: Date.now(), user, time: "just now" },
        ...prev.slice(0, 9),
      ]);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return activity;
}