import { useState } from 'react'
import { AlertOctagon, AlertTriangle, Info, X, Check } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { SkeletonListRow } from '../components/Skeleton.jsx'
import { timeAgo } from '../utils/format.js'

const SEVERITY = {
  critical: { icon: AlertOctagon, tone: 'text-signal-coral bg-signal-coral/10 border-signal-coral/25', label: 'Critical' },
  warning: { icon: AlertTriangle, tone: 'text-signal-amber bg-signal-amber/10 border-signal-amber/25', label: 'Warning' },
  info: { icon: Info, tone: 'text-signal-blue bg-signal-blue/10 border-signal-blue/25', label: 'Info' },
}

export default function Alerts() {
  const { alerts: liveAlerts, loading } = useTelemetry()
  const [dismissed, setDismissed] = useState(new Set())
  const [readOverrides, setReadOverrides] = useState({})
  const [filter, setFilter] = useState('all')

  // reconcile freshly generated alerts with local read/dismiss state
  const alerts = liveAlerts
    .filter((a) => !dismissed.has(a.id))
    .map((a) => ({ ...a, read: readOverrides[a.id] ?? a.read }))
    .filter((a) => filter === 'all' || a.severity === filter)

  const unreadCount = alerts.filter((a) => !a.read).length

  function dismiss(id) {
    setDismissed((prev) => new Set(prev).add(id))
  }
  function markRead(id) {
    setReadOverrides((prev) => ({ ...prev, [id]: true }))
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="skeleton w-28 h-6 rounded-full" />
        <div className="flex flex-col gap-2.5">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonListRow key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 animate-fadeScale">
      <div className="flex flex-wrap items-center gap-3">
        <span className="chip bg-signal-coral/10 border-signal-coral/25 text-signal-coral">
          {unreadCount} unread
        </span>
        <div className="flex gap-1.5 ml-auto">
          {['all', 'critical', 'warning', 'info'].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`chip capitalize transition-colors ${
                filter === s
                  ? 'bg-signal-teal/10 border-signal-teal/25 text-signal-teal'
                  : 'bg-base-800 border-base-border text-ink-500 hover:text-ink-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2.5">
        {alerts.map((a) => {
          const s = SEVERITY[a.severity]
          const Icon = s.icon
          return (
            <div
              key={a.id}
              className={`panel p-4 flex items-start gap-3 transition-all duration-200 hover:border-ink-700 ${!a.read ? 'border-l-2 border-l-signal-teal' : ''}`}
            >
              <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${s.tone}`}>
                <Icon size={15} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-ink-100">{a.title}</span>
                  <span className={`chip ${s.tone} py-0`}>{s.label}</span>
                  {!a.read && <span className="w-1.5 h-1.5 rounded-full bg-signal-teal" />}
                </div>
                <p className="text-xs text-ink-500 mt-1">{a.detail}</p>
                <div className="flex items-center gap-3 mt-2 text-[11px] font-mono text-ink-700">
                  <span>{a.server}</span>
                  <span>·</span>
                  <span>{timeAgo(a.time)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {!a.read && (
                  <button
                    onClick={() => markRead(a.id)}
                    title="Mark as read"
                    className="w-7 h-7 rounded-lg bg-base-800 border border-base-border flex items-center justify-center hover:border-signal-teal/40 hover:text-signal-teal transition-colors"
                  >
                    <Check size={13} />
                  </button>
                )}
                <button
                  onClick={() => dismiss(a.id)}
                  title="Dismiss alert"
                  className="w-7 h-7 rounded-lg bg-base-800 border border-base-border flex items-center justify-center hover:border-signal-coral/40 hover:text-signal-coral transition-colors"
                >
                  <X size={13} />
                </button>
              </div>
            </div>
          )
        })}
        {alerts.length === 0 && (
          <div className="panel p-10 text-center text-ink-500 text-sm">
            No alerts here — everything's quiet.
          </div>
        )}
      </div>
    </div>
  )
}
