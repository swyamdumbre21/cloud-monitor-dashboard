import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const COLORS = {
  teal: '#2DD9C4',
  violet: '#8D7FFF',
  blue: '#4E8FFF',
  amber: '#F5A623',
}

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-base-800 border border-base-border rounded-lg px-3 py-2 shadow-panel">
      <div className="text-[10px] font-mono text-ink-500 mb-1">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="text-xs font-mono text-ink-100">
          {p.value.toFixed(1)}{unit}
        </div>
      ))}
    </div>
  )
}

export function TrendArea({ data, dataKey, color = 'teal', unit = '%' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id={`area-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={COLORS[color]} stopOpacity={0.35} />
            <stop offset="100%" stopColor={COLORS[color]} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 6" stroke="#1A2338" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} minTickGap={30} />
        <YAxis tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<CustomTooltip unit={unit} />} />
        <Area type="monotone" dataKey={dataKey} stroke={COLORS[color]} strokeWidth={2} fill={`url(#area-${dataKey})`} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function TrendLine({ data, dataKey, color = 'teal', unit = '' }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 6" stroke="#1A2338" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} minTickGap={30} />
        <YAxis tick={{ fontSize: 10, fill: '#4C5670' }} axisLine={false} tickLine={false} width={32} />
        <Tooltip content={<CustomTooltip unit={unit} />} />
        <Line type="monotone" dataKey={dataKey} stroke={COLORS[color]} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
