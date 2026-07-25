import { useEffect, useMemo, useState } from 'react'
import { Search, Info, CheckCircle2, AlertTriangle, XCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { SkeletonLogRow } from '../components/Skeleton.jsx'

const LEVELS = {
  info: { icon: Info, tone: 'text-signal-blue', label: 'Info' },
  success: { icon: CheckCircle2, tone: 'text-signal-teal', label: 'Success' },
  warning: { icon: AlertTriangle, tone: 'text-signal-amber', label: 'Warning' },
  error: { icon: XCircle, tone: 'text-signal-coral', label: 'Error' },
}

const PAGE_SIZE = 15

function formatTime(t) {
  return new Date(t).toLocaleTimeString('en-IN', { hour12: false })
}

export default function Logs() {
  const { logs, loading } = useTelemetry()
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState('all')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    return logs.filter(
      (l) =>
        (level === 'all' || l.level === level) &&
        (l.message.toLowerCase().includes(query.toLowerCase()) ||
          l.service.toLowerCase().includes(query.toLowerCase()))
    )
  }, [logs, query, level])

  // Reset to page 1 whenever the active filters change, so results are never hidden off-screen
  useEffect(() => {
    setPage(1)
  }, [query, level])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  const counts = logs.reduce((acc, l) => ({ ...acc, [l.level]: (acc[l.level] || 0) + 1 }), {})

  if (loading) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <div className="skeleton w-64 h-9 rounded-xl" />
          <div className="skeleton w-24 h-9 rounded-xl" />
        </div>
        <div className="panel overflow-hidden">
          {Array.from({ length: 10 }).map((_, i) => <SkeletonLogRow key={i} />)}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 animate-fadeScale">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex items-center gap-2 bg-base-800/60 border border-base-border rounded-xl px-3 py-2 flex-1 max-w-sm">
          <Search size={15} className="text-ink-500" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs by message or service…"
            className="bg-transparent text-sm outline-none placeholder:text-ink-500 w-full"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          <button
            onClick={() => setLevel('all')}
            className={`chip transition-colors ${level === 'all' ? 'bg-signal-teal/10 border-signal-teal/25 text-signal-teal' : 'bg-base-800 border-base-border text-ink-500 hover:text-ink-300'}`}
          >
            All ({logs.length})
          </button>
          {Object.entries(LEVELS).map(([key, cfg]) => (
            <button
              key={key}
              onClick={() => setLevel(key)}
              className={`chip transition-colors ${level === key ? `bg-base-800 border-base-border ${cfg.tone}` : 'bg-base-800 border-base-border text-ink-500 hover:text-ink-300'}`}
            >
              {cfg.label} ({counts[key] || 0})
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="font-mono text-xs">
          {pageRows.map((l) => {
            const cfg = LEVELS[l.level]
            const Icon = cfg.icon
            return (
              <div key={l.id} className="flex items-start gap-3 px-4 py-2.5 border-b border-base-border/50 hover:bg-base-800/40 transition-colors">
                <span className="text-ink-700 shrink-0 w-[76px]">{formatTime(l.time)}</span>
                <Icon size={13} className={`${cfg.tone} shrink-0 mt-0.5`} />
                <span className={`shrink-0 w-16 uppercase text-[10px] tracking-wide ${cfg.tone}`}>{l.level}</span>
                <span className="text-ink-500 shrink-0 w-28 truncate">{l.service}</span>
                <span className="text-ink-300 min-w-0">{l.message}</span>
              </div>
            )
          })}
          {pageRows.length === 0 && (
            <div className="px-4 py-10 text-center text-ink-500 text-sm font-body">No logs match your filters.</div>
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-base-border text-xs text-ink-500 font-body">
          <span>
            Showing {pageRows.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="w-7 h-7 rounded-lg bg-base-800 border border-base-border flex items-center justify-center disabled:opacity-30 hover:border-ink-700 transition-colors"
            >
              <ChevronLeft size={13} />
            </button>
            <span className="font-mono px-2">{safePage} / {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="w-7 h-7 rounded-lg bg-base-800 border border-base-border flex items-center justify-center disabled:opacity-30 hover:border-ink-700 transition-colors"
            >
              <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
