import {
  Cpu, MemoryStick, HardDrive, Wifi, Gauge, Thermometer,
  Clock, ListTree, ArrowUpDown, Timer, Database, Zap,
} from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import MetricCard from '../components/MetricCard.jsx'
import { TrendArea, TrendLine } from '../components/charts/TrendChart.jsx'
import DiskDoughnut from '../components/charts/DiskDoughnut.jsx'
import { MonthlyBarChart, LoadHeatmap } from '../components/charts/MiscCharts.jsx'
import ActivityTimeline from '../components/ActivityTimeline.jsx'
import { SkeletonMetricCard, SkeletonChartPanel } from '../components/Skeleton.jsx'
import { avg } from '../utils/stats.js'

export default function Dashboard() {
  const { servers, history, activity, loading } = useTelemetry()

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="skeleton w-40 h-6 rounded-full" />
          <div className="skeleton w-32 h-6 rounded-full" />
          <div className="skeleton w-24 h-6 rounded-full" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, i) => <SkeletonMetricCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
          <div className="xl:col-span-2"><SkeletonChartPanel /></div>
          <SkeletonChartPanel />
        </div>
      </div>
    )
  }

  const cpu = avg(servers, 'cpu')
  const ram = avg(servers, 'ram')
  const storage = avg(servers, 'storage')
  const latency = avg(servers, 'latency')
  const online = servers.filter((s) => s.status === 'online').length

  const sparkCpu = history.slice(-10).map((h) => ({ v: h.cpu }))
  const sparkRam = history.slice(-10).map((h) => ({ v: h.ram }))
  const sparkNet = history.slice(-10).map((h) => ({ v: h.network }))

  const cards = [
    { icon: Cpu, label: 'CPU Usage', value: cpu, tone: 'teal', spark: sparkCpu, trend: 2.4 },
    { icon: MemoryStick, label: 'RAM Usage', value: ram, tone: 'violet', spark: sparkRam, trend: -1.1 },
    { icon: HardDrive, label: 'Disk Usage', value: storage, tone: 'amber', trend: 0.6 },
    { icon: Wifi, label: 'Network Usage', value: history[history.length - 1].network, unit: 'Mb/s', tone: 'blue', spark: sparkNet, isPercent: false, trend: 4.2 },
    { icon: Gauge, label: 'GPU Usage', value: 34 + (cpu % 20), tone: 'violet', trend: -3.0 },
    { icon: Thermometer, label: 'Temperature', value: 42 + (cpu % 15), unit: '°C', tone: 'coral', isPercent: false, trend: 1.2 },
    { icon: Clock, label: 'Server Uptime', value: 99.9, decimals: 2, tone: 'teal', trend: 0.0 },
    { icon: ListTree, label: 'Running Processes', value: 210 + Math.round(cpu), unit: '', isPercent: false, tone: 'blue', trend: 0.8 },
    { icon: ArrowUpDown, label: 'Bandwidth', value: history[history.length - 1].network * 1.8, unit: 'Mb/s', isPercent: false, tone: 'amber', trend: 3.1 },
    { icon: Timer, label: 'Latency', value: latency, decimals: 0, unit: 'ms', isPercent: false, tone: 'coral', trend: -2.3 },
    { icon: Database, label: 'DB Connections', value: 60 + Math.round(ram % 40), unit: '', isPercent: false, tone: 'violet', trend: 1.4 },
    { icon: Zap, label: 'API Response Time', value: 80 + (latency % 60), decimals: 0, unit: 'ms', isPercent: false, tone: 'teal', trend: -0.9 },
  ]

  return (
    <div className="flex flex-col gap-6 animate-fadeScale">
      {/* Status strip */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="chip bg-signal-teal/10 border-signal-teal/25 text-signal-teal">
          {online}/{servers.length} nodes online
        </span>
        <span className="chip bg-base-800 border-base-border text-ink-300">
          Updated every 3s
        </span>
        <span className="chip bg-base-800 border-base-border text-ink-300">
          6 regions
        </span>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <MetricCard key={c.label} index={i} {...c} />
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="panel panel-hover p-4 xl:col-span-2 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="label-eyebrow">CPU usage — last 72s</span>
            <span className="text-signal-teal text-xs font-mono">{cpu.toFixed(1)}%</span>
          </div>
          <div className="h-[220px]">
            <TrendArea data={history} dataKey="cpu" color="teal" />
          </div>
        </div>
        <div className="panel panel-hover p-4 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="label-eyebrow">Disk breakdown</span>
          </div>
          <div className="h-[220px]">
            <DiskDoughnut />
          </div>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">RAM usage</span>
          <div className="h-[160px] mt-2">
            <TrendArea data={history} dataKey="ram" color="violet" />
          </div>
        </div>
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">Network traffic (Mb/s)</span>
          <div className="h-[160px] mt-2">
            <TrendLine data={history} dataKey="network" color="blue" unit=" Mb/s" />
          </div>
        </div>
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">Requests per minute</span>
          <div className="h-[160px] mt-2">
            <TrendLine data={history} dataKey="requests" color="amber" unit="/min" />
          </div>
        </div>
      </div>

      {/* Charts row 3 + activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">Monthly performance score</span>
          <div className="h-[180px] mt-2">
            <MonthlyBarChart />
          </div>
        </div>
        <div className="panel panel-hover p-4">
          <span className="label-eyebrow">Server load heatmap — 7d × 12h</span>
          <div className="h-[180px] mt-2">
            <LoadHeatmap />
          </div>
        </div>
        <ActivityTimeline items={activity} />
      </div>
    </div>
  )
}
