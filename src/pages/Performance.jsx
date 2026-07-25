import { Zap, Timer, Gauge, TrendingUp, TrendingDown, Wifi, AlertCircle } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { TrendLine } from '../components/charts/TrendChart.jsx'
import { SkeletonBlock, SkeletonChartPanel } from '../components/Skeleton.jsx'

const TONE_CLASSES = {
  blue: { bg: 'bg-signal-blue/10', border: 'border-signal-blue/25', text: 'text-signal-blue' },
  teal: { bg: 'bg-signal-teal/10', border: 'border-signal-teal/25', text: 'text-signal-teal' },
  coral: { bg: 'bg-signal-coral/10', border: 'border-signal-coral/25', text: 'text-signal-coral' },
  violet: { bg: 'bg-signal-violet/10', border: 'border-signal-violet/25', text: 'text-signal-violet' },
  amber: { bg: 'bg-signal-amber/10', border: 'border-signal-amber/25', text: 'text-signal-amber' },
}

export default function Performance() {
  const { servers, history, loading } = useTelemetry()

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="panel p-5 flex items-center gap-4">
              <SkeletonBlock className="w-11 h-11 rounded-xl" />
              <div className="flex-1 flex flex-col gap-2">
                <SkeletonBlock className="w-20 h-2.5 rounded" />
                <SkeletonBlock className="w-32 h-4 rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="panel p-4 flex flex-col gap-2">
              <SkeletonBlock className="w-8 h-8 rounded-lg" />
              <SkeletonBlock className="w-20 h-2.5 rounded mt-1" />
              <SkeletonBlock className="w-14 h-4 rounded" />
            </div>
          ))}
        </div>
        <SkeletonChartPanel />
      </div>
    )
  }

  const online = servers.filter((s) => s.status !== 'offline')
  const fastest = [...online].sort((a, b) => a.latency - b.latency)[0]
  const slowest = [...online].sort((a, b) => b.latency - a.latency)[0]
  const avgPing = online.reduce((sum, s) => sum + s.latency, 0) / online.length
  const errorRate = (100 - (online.length / servers.length) * 100 + Math.random() * 0.4).toFixed(2)
  const successRate = (100 - errorRate).toFixed(2)
  const bandwidth = history.at(-1).network * 2.1

  const stats = [
    { label: 'Network speed', value: `${bandwidth.toFixed(0)} Mb/s`, icon: Wifi, tone: 'blue' },
    { label: 'Average ping', value: `${avgPing.toFixed(0)}ms`, icon: Timer, tone: 'teal' },
    { label: 'Request success rate', value: `${successRate}%`, icon: TrendingUp, tone: 'teal' },
    { label: 'Error rate', value: `${errorRate}%`, icon: AlertCircle, tone: 'coral' },
    { label: 'Bandwidth usage', value: `${(bandwidth * 0.72).toFixed(0)} Mb/s`, icon: Gauge, tone: 'violet' },
    { label: 'Peak throughput', value: `${(bandwidth * 1.4).toFixed(0)} Mb/s`, icon: Zap, tone: 'amber' },
  ]

  return (
    <div className="flex flex-col gap-6 animate-fadeScale">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="panel panel-hover p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-signal-teal/10 border border-signal-teal/25 flex items-center justify-center shrink-0">
            <TrendingUp size={18} className="text-signal-teal" />
          </div>
          <div className="min-w-0">
            <span className="label-eyebrow">Fastest server</span>
            <div className="font-mono text-lg font-semibold text-ink-100 truncate">{fastest?.name}</div>
            <div className="text-xs text-ink-500">{fastest?.latency.toFixed(0)}ms · {fastest?.location}</div>
          </div>
        </div>
        <div className="panel panel-hover p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-signal-coral/10 border border-signal-coral/25 flex items-center justify-center shrink-0">
            <TrendingDown size={18} className="text-signal-coral" />
          </div>
          <div className="min-w-0">
            <span className="label-eyebrow">Slowest server</span>
            <div className="font-mono text-lg font-semibold text-ink-100 truncate">{slowest?.name}</div>
            <div className="text-xs text-ink-500">{slowest?.latency.toFixed(0)}ms · {slowest?.location}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {stats.map((s) => {
          const t = TONE_CLASSES[s.tone]
          return (
            <div key={s.label} className="panel panel-hover p-4">
              <div className={`icon-tile w-8 h-8 rounded-lg ${t.bg} border ${t.border} flex items-center justify-center mb-2.5`}>
                <s.icon size={15} className={t.text} />
              </div>
              <span className="label-eyebrow">{s.label}</span>
              <div className="font-mono text-lg font-semibold text-ink-100 mt-1">{s.value}</div>
            </div>
          )
        })}
      </div>

      <div className="panel panel-hover p-4">
        <span className="label-eyebrow">Latency across the fleet — live</span>
        <div className="h-[220px] mt-2">
          <TrendLine data={history.map((h) => ({ ...h, latency: avgPing + (h.cpu - 50) * 0.6 }))} dataKey="latency" color="amber" unit="ms" />
        </div>
      </div>
    </div>
  )
}
