export function formatTime(ms) {
  if (ms <= 0) return { hours: "00", minutes: "00", seconds: "00" };
  const total = Math.floor(ms / 1000);
  const hours = String(Math.floor(total / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
  const seconds = String(total % 60).padStart(2, "0");
  return { hours, minutes, seconds };
}