import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'
import { AreaChart, Area, ResponsiveContainer } from 'recharts'
import { motion } from 'framer-motion'
import { slugify } from '../utils/format.js'

const TONES = {
  teal: { text: 'text-signal-teal', bg: 'bg-signal-teal', bgSoft: 'bg-signal-teal/10', border: 'border-signal-teal/25', hex: '#2DD9C4' },
  violet: { text: 'text-signal-violet', bg: 'bg-signal-violet', bgSoft: 'bg-signal-violet/10', border: 'border-signal-violet/25', hex: '#8D7FFF' },
  amber: { text: 'text-signal-amber', bg: 'bg-signal-amber', bgSoft: 'bg-signal-amber/10', border: 'border-signal-amber/25', hex: '#F5A623' },
  blue: { text: 'text-signal-blue', bg: 'bg-signal-blue', bgSoft: 'bg-signal-blue/10', border: 'border-signal-blue/25', hex: '#4E8FFF' },
  coral: { text: 'text-signal-coral', bg: 'bg-signal-coral', bgSoft: 'bg-signal-coral/10', border: 'border-signal-coral/25', hex: '#F0554B' },
}

function useAnimatedNumber(target, decimals = 0) {
  const [display, setDisplay] = useState(target)
  const prev = useRef(target)
  useEffect(() => {
    const start = prev.current
    const delta = target - start
    const duration = 600
    const t0 = performance.now()
    let raf
    function tick(t) {
      const p = Math.min(1, (t - t0) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(start + delta * eased)
      if (p < 1) raf = requestAnimationFrame(tick)
      else prev.current = target
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target])
  return display.toFixed(decimals)
}

export default function MetricCard({ icon: Icon, label, value, unit = '%', decimals = 0, tone = 'teal', spark, trend, isPercent = true, index = 0 }) {
  const animated = useAnimatedNumber(value, decimals)
  const t = TONES[tone]
  const trendUp = trend >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.16, 1, 0.3, 1] }}
      className="panel panel-hover p-4 flex flex-col gap-3 min-w-0 group"
    >
      <div className="flex items-center justify-between">
        <div className={`icon-tile w-8 h-8 rounded-lg ${t.bgSoft} border ${t.border} flex items-center justify-center`}>
          <Icon size={15} className={t.text} />
        </div>
        {trend !== undefined && (
          <span className={`flex items-center gap-0.5 text-[11px] font-mono transition-colors ${trendUp ? 'text-signal-coral' : 'text-signal-teal'}`}>
            {trendUp ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend).toFixed(1)}%
          </span>
        )}
      </div>

      <div>
        <div className="label-eyebrow mb-1">{label}</div>
        <div className="font-mono font-semibold text-2xl text-ink-100 tabular-nums">
          {animated}<span className="text-ink-500 text-base ml-0.5">{unit}</span>
        </div>
      </div>

      {isPercent && (
        <div className="h-1.5 rounded-full bg-base-800 overflow-hidden">
          <div className={`h-full rounded-full ${t.bg} transition-all duration-700 ease-out`} style={{ width: `${Math.min(100, value)}%` }} />
        </div>
      )}

      {spark && (
        <div className="h-8 -mx-1 -mb-1 opacity-80 group-hover:opacity-100 transition-opacity duration-300">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={spark}>
              <defs>
                <linearGradient id={`spark-${slugify(label)}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={t.hex} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={t.hex} stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area type="monotone" dataKey="v" stroke={t.hex} strokeWidth={1.5} fill={`url(#spark-${slugify(label)})`} isAnimationActive={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  )
}
