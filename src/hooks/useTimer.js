import { useState, useEffect } from "react";
import { formatTime } from "../utils/formatTime";

export default function useTimer(endsAt) {
  const [time, setTime] = useState(formatTime(endsAt - Date.now()));

  useEffect(() => {
    const interval = setInterval(() => {
      setTime(formatTime(endsAt - Date.now()));
    }, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  return time;
}