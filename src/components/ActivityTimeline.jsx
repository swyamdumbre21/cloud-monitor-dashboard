import { LogIn, RotateCcw, Archive, AlertTriangle, TrendingUp, DatabaseZap } from 'lucide-react'
import { timeAgo } from '../utils/format.js'

const ICONS = {
  login: LogIn,
  restart: RotateCcw,
  backup: Archive,
  alert: AlertTriangle,
  spike: TrendingUp,
  db: DatabaseZap,
}

const TONES = {
  login: 'text-signal-blue bg-signal-blue/10 border-signal-blue/25',
  restart: 'text-signal-violet bg-signal-violet/10 border-signal-violet/25',
  backup: 'text-signal-teal bg-signal-teal/10 border-signal-teal/25',
  alert: 'text-signal-coral bg-signal-coral/10 border-signal-coral/25',
  spike: 'text-signal-amber bg-signal-amber/10 border-signal-amber/25',
  db: 'text-signal-blue bg-signal-blue/10 border-signal-blue/25',
}


export default function ActivityTimeline({ items }) {
  return (
    <div className="panel p-4 flex flex-col">
      <span className="label-eyebrow mb-3">Activity timeline</span>
      <div className="flex flex-col gap-3 overflow-y-auto max-h-[220px] pr-1">
        {items.map((item) => {
          const Icon = ICONS[item.type]
          return (
            <div key={item.id} className="flex items-start gap-2.5">
              <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${TONES[item.type]}`}>
                <Icon size={12} />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-ink-300 leading-snug">{item.text}</p>
                <span className="text-[10px] font-mono text-ink-500">{timeAgo(item.time)}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
