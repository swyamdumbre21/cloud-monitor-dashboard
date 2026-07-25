// Shared numeric helpers for aggregating server telemetry.
// Previously `avg` was duplicated identically in Dashboard.jsx and Analytics.jsx.

export function avg(items, key) {
  if (!items.length) return 0
  return items.reduce((sum, item) => sum + item[key], 0) / items.length
}

export function peak(items, key) {
  if (!items.length) return 0
  return Math.max(...items.map((item) => item[key]))
}
