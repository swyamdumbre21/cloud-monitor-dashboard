// Shared formatting helpers. Previously duplicated (with slightly different
// behavior) across Sidebar, Topbar, Profile, Alerts, and ActivityTimeline —
// consolidated here as the single source of truth.

export function initials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'U'
  )
}

/**
 * Formats a past timestamp as a relative "time ago" string.
 * Single implementation shared by the activity feed and alerts list
 * (previously two slightly-inconsistent copies existed).
 */
export function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - timestamp) / 1000)
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

/** Slugifies arbitrary text into a value safe for use as an SVG/DOM id fragment. */
export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}
