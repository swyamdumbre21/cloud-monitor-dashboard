import { Download, TrendingUp, Activity, ShieldCheck } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { TrendArea } from '../components/charts/TrendChart.jsx'
import { MonthlyBarChart } from '../components/charts/MiscCharts.jsx'
import { SkeletonBlock, SkeletonChartPanel } from '../components/Skeleton.jsx'
import { avg, peak } from '../utils/stats.js'

const STATS = (servers, history) => [
  { label: 'Average CPU', value: `${avg(servers, 'cpu').toFixed(1)}%`, icon: Activity, tone: 'teal' },
  { label: 'Peak usage', value: `${peak(servers, 'cpu').toFixed(0)}%`, icon: TrendingUp, tone: 'coral' },
  { label: 'Monthly uptime', value: '99.94%', icon: ShieldCheck, tone: 'teal' },
  { label: 'Downtime (30d)', value: '26m', icon: Activity, tone: 'amber' },
  { label: 'Avg response time', value: `${(80 + avg(servers, 'latency') % 40).toFixed(0)}ms`, icon: TrendingUp, tone: 'blue' },
  { label: 'Traffic (24h)', value: `${(history.at(-1).requests * 60 / 1000).toFixed(1)}k reqs`, icon: Activity, tone: 'violet' },
]

export default function Analytics() {
  const { servers, history, loading } = useTelemetry()

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <SkeletonBlock className="w-48 h-4 rounded" />
          <SkeletonBlock className="w-32 h-9 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="panel p-5 flex items-center justify-center">
            <SkeletonBlock className="w-28 h-28 rounded-full" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:col-span-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="panel p-4 flex flex-col gap-2">
                <SkeletonBlock className="w-20 h-2.5 rounded" />
                <SkeletonBlock className="w-16 h-5 rounded" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <SkeletonChartPanel />
          <SkeletonChartPanel />
        </div>
      </div>
    )
  }

  const healthScore = Math.round(
    100 - avg(servers, 'cpu') * 0.15 - avg(servers, 'ram') * 0.1 - avg(servers, 'latency') * 0.05
  )
  const stats = STATS(servers, history)

  return (
    <div className="flex flex-col gap-6 animate-fadeScale">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-500">Rolling window: last 30 days, refreshed live</p>
        <button className="btn-primary flex items-center gap-2">
          <Download size={14} />
          Export report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="panel panel-hover p-5 lg:col-span-1 flex flex-col items-center justify-center text-center">
          <span className="label-eyebrow mb-2">Server health score</span>
          <div className="relative w-28 h-28">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#1A2338" strokeWidth="10" />
              <circle
                cx="50" cy="50" r="42" fill="none" stroke="#2DD9C4" strokeWidth="10"
                strokeDasharray={`${(healthScore / 100) * 264} 264`}
                strokeLinecap="round"
                style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-mono font-semibold text-2xl">
              {healthScore}
            </div>
          </div>
          <span className="text-xs text-ink-500 mt-2">out of 100 — healthy</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 lg:col-span-3">
          {stats.map((s) => (
            <div key={s.label} className="panel panel-hover p-4">
              <span className="label-eyebrow">{s.label}</span>
              <div className="font-mono text-xl font-semibold text-ink-100 mt-1.5">{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">CPU trend</span>
          <div className="h-[220px] mt-2">
            <TrendArea data={history} dataKey="cpu" color="teal" />
          </div>
        </div>
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">Monthly performance score</span>
          <div className="h-[220px] mt-2">
            <MonthlyBarChart />
          </div>
        </div>
      </div>
    </div>
  )
}
