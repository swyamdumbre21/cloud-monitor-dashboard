import { useMemo, useState } from 'react'
import { Search, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { SkeletonTableRow } from '../components/Skeleton.jsx'

const STATUS_STYLE = {
  online: { dot: 'bg-signal-teal', text: 'text-signal-teal', label: 'Online' },
  warning: { dot: 'bg-signal-amber', text: 'text-signal-amber', label: 'Warning' },
  offline: { dot: 'bg-signal-coral', text: 'text-signal-coral', label: 'Offline' },
}

const PAGE_SIZE = 8

export default function Servers() {
  const { servers, loading } = useTelemetry()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let rows = servers.filter((s) =>
      (statusFilter === 'all' || s.status === statusFilter) &&
      (s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.location.toLowerCase().includes(query.toLowerCase()) ||
        s.ip.includes(query))
    )
    rows = [...rows].sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey]
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv
      return sortDir === 'asc' ? cmp : -cmp
    })
    return rows
  }, [servers, query, statusFilter, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  // Servers update live every 3s, which can shrink `filtered` (e.g. a server
  // currently on page 3 goes offline while the "online" filter is active).
  // Without clamping, `page` could point past the new last page, showing an
  // incorrect "no results" state even though earlier pages still have rows.
  const safePage = Math.min(page, totalPages)
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  function toggleSort(key) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const columns = [
    { key: 'name', label: 'Server' },
    { key: 'location', label: 'Location' },
    { key: 'ip', label: 'IP address' },
    { key: 'status', label: 'Status' },
    { key: 'cpu', label: 'CPU' },
    { key: 'ram', label: 'RAM' },
    { key: 'storage', label: 'Storage' },
    { key: 'latency', label: 'Latency' },
  ]

  return (
    <div className="flex flex-col gap-4 animate-fadeScale">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex items-center gap-2 bg-base-800/60 border border-base-border rounded-xl px-3 py-2 flex-1 max-w-sm">
          <Search size={15} className="text-ink-500" />
          <input
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1) }}
            placeholder="Search by name, region, IP…"
            className="bg-transparent text-sm outline-none placeholder:text-ink-500 w-full"
          />
        </div>
        <div className="flex gap-1.5">
          {['all', 'online', 'warning', 'offline'].map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1) }}
              className={`chip capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-signal-teal/10 border-signal-teal/25 text-signal-teal'
                  : 'bg-base-800 border-base-border text-ink-500 hover:text-ink-300'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-base-border">
                {columns.map((c) => (
                  <th key={c.key} className="text-left px-4 py-3">
                    <button onClick={() => toggleSort(c.key)} className="flex items-center gap-1 label-eyebrow hover:text-ink-300 transition-colors">
                      {c.label}
                      <ArrowUpDown size={11} className={sortKey === c.key ? 'text-signal-teal' : 'text-ink-700'} />
                    </button>
                  </th>
                ))}
                <th className="px-4 py-3 text-left"><span className="label-eyebrow">Last checked</span></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 8 }).map((_, i) => <SkeletonTableRow key={i} cols={9} />)
              ) : (
                <>
                  {pageRows.map((s) => {
                    const st = STATUS_STYLE[s.status]
                    return (
                      <tr key={s.id} className="border-b border-base-border/60 hover:bg-base-800/50 transition-colors duration-150">
                        <td className="px-4 py-3 font-mono text-ink-100">{s.name}</td>
                        <td className="px-4 py-3 text-ink-300">{s.location}</td>
                        <td className="px-4 py-3 font-mono text-ink-500">{s.ip}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 ${st.text} text-xs font-medium`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                            {st.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-ink-300">{s.cpu.toFixed(0)}%</td>
                        <td className="px-4 py-3 font-mono text-ink-300">{s.ram.toFixed(0)}%</td>
                        <td className="px-4 py-3 font-mono text-ink-300">{s.storage.toFixed(0)}%</td>
                        <td className="px-4 py-3 font-mono text-ink-300">{s.latency.toFixed(0)}ms</td>
                        <td className="px-4 py-3 text-ink-500 text-xs">just now</td>
                      </tr>
                    )
                  })}
                  {pageRows.length === 0 && (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-ink-500 text-sm">
                        No servers match your filters.
                      </td>
                    </tr>
                  )}
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-t border-base-border text-xs text-ink-500">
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
