export function daysAgoLabel(date: Date) {
  const days = Math.round((Date.now() - date.getTime()) / 86_400_000);
  return days === 0 ? "Today" : days === 1 ? "Yesterday" : `${days}d ago`;
}

export function hoursAgoLabel(date: Date) {
  const hours = Math.round((Date.now() - date.getTime()) / 3_600_000);
  return hours < 24 ? `${hours}h ago` : `${Math.round(hours / 24)}d ago`;
}
