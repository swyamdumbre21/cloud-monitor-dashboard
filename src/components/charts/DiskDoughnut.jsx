import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { DISK_BREAKDOWN } from '../../data/mockData'

export default function DiskDoughnut() {
  const used = 100 - DISK_BREAKDOWN.find((d) => d.name === 'Free').value
  return (
    <div className="relative h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={DISK_BREAKDOWN}
            dataKey="value"
            nameKey="name"
            innerRadius="62%"
            outerRadius="88%"
            paddingAngle={2}
            stroke="none"
            isAnimationActive={false}
          >
            {DISK_BREAKDOWN.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            content={({ active, payload }) =>
              active && payload?.length ? (
                <div className="bg-base-800 border border-base-border rounded-lg px-3 py-1.5 text-xs font-mono">
                  {payload[0].name}: {payload[0].value}%
                </div>
              ) : null
            }
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <span className="font-mono font-semibold text-2xl text-ink-100">{used}%</span>
        <span className="text-[10px] text-ink-500">used</span>
      </div>
    </div>
  )
}
