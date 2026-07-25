import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { MONTHLY_PERFORMANCE } from '../../data/mockData'

export function MonthlyBarChart() {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={MONTHLY_PERFORMANCE} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="#1A2338" vertical={false} />
        <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} width={28} />
        <Tooltip
          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
          content={({ active, payload, label }) =>
            active && payload?.length ? (
              <div className="bg-base-800 border border-base-border rounded-lg px-3 py-1.5 text-xs font-mono">
                {label}: {payload[0].value}
              </div>
            ) : null
          }
        />
        <Bar dataKey="score" radius={[6, 6, 0, 0]} isAnimationActive={false}>
          {MONTHLY_PERFORMANCE.map((entry, i) => (
            <Cell key={i} fill={entry.month === 'Jul' ? '#2DD9C4' : '#242F4A'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

// Simulated 7 (days) x 12 (hours) server load heatmap
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

function cellColor(v) {
  if (v > 85) return 'bg-signal-coral'
  if (v > 65) return 'bg-signal-amber'
  if (v > 40) return 'bg-signal-teal/70'
  if (v > 20) return 'bg-signal-teal/35'
  return 'bg-base-800'
}

// Computed once at module load, not per-render or per-mount. Previously this
// lived in a function named `useHeatmapData` that wasn't a real hook (it
// called no hooks and used a static property on the function object as a
// cache) — misleading name for anyone reading the code, and an anti-pattern
// for a value that only ever needs to be computed once.
const HEATMAP_DATA = Array.from({ length: 7 }, () =>
  Array.from({ length: 12 }, () => 15 + Math.random() * 80)
)

export function LoadHeatmap() {
  return (
    <div className="flex gap-1.5 h-full items-center">
      <div className="flex flex-col justify-between h-full py-1 pr-1">
        {DAYS.map((d) => (
          <span key={d} className="text-[9px] font-mono text-ink-500 leading-none">{d}</span>
        ))}
      </div>
      <div className="grid grid-flow-col gap-1 flex-1 h-full" style={{ gridTemplateRows: 'repeat(7, minmax(0, 1fr))' }}>
        {HEATMAP_DATA.map((row, r) =>
          row.map((v, c) => (
            <div key={`${r}-${c}`} className={`rounded-[3px] ${cellColor(v)}`} title={`${v.toFixed(0)}% load`} />
          ))
        )}
      </div>
    </div>
  )
}
