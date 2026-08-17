/**
 * Masks a user's name/email for the public live-activity feed so we never
 * leak PII to every connected client, e.g. "Rahul Verma" -> "Rahul V."
 */
export function maskUsername(name = "Someone") {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    const p = parts[0];
    return p.length <= 2 ? `${p}***` : `${p.slice(0, 3)}***`;
  }
  return `${parts[0]} ${parts[1][0]}.`;
}

export default maskUsername;
