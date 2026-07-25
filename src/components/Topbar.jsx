import { useEffect, useState } from 'react'
import { Search, Bell, Menu } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useLocation, Link } from 'react-router-dom'
import { initials } from '../utils/format.js'

const TITLES = {
  '/': ['Dashboard', 'Live overview of your infrastructure'],
  '/servers': ['Servers', 'All nodes across every region'],
  '/alerts': ['Alerts', 'Issues that need your attention'],
  '/analytics': ['Analytics', 'Trends across the last 30 days'],
  '/profile': ['Profile', 'Your account and preferences'],
  '/logs': ['Logs', 'Live application and infrastructure logs'],
  '/performance': ['Performance', 'Speed, throughput, and reliability'],
  '/settings': ['Settings', 'Configure your workspace'],
}

export default function Topbar({ onOpenMobileNav = () => {} }) {
  const [now, setNow] = useState(new Date())
  const { alerts } = useTelemetry()
  const { user } = useAuth()
  const location = useLocation()
  const unread = alerts.filter((a) => !a.read).length
  const [title, subtitle] = TITLES[location.pathname] || TITLES['/']

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])

  return (
    <header className="sticky top-0 z-10 border-b border-base-border bg-base-950/80 backdrop-blur-xl px-4 md:px-8 py-4 flex items-center gap-4">
      <button
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className="md:hidden w-9 h-9 rounded-xl bg-base-800 border border-base-border flex items-center justify-center text-ink-300 shrink-0"
      >
        <Menu size={16} />
      </button>

      <div className="min-w-0">
        <h1 className="font-display font-semibold text-lg leading-tight tracking-tight">{title}</h1>
        <p className="text-xs text-ink-500 hidden sm:block">{subtitle}</p>
      </div>

      <div className="flex-1 max-w-sm hidden lg:flex items-center gap-2 bg-base-800/60 border border-base-border rounded-xl px-3 py-2 ml-4">
        <Search size={15} className="text-ink-500" />
        <input
          placeholder="Search servers, alerts, logs…"
          className="bg-transparent text-sm outline-none placeholder:text-ink-500 w-full"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        <div className="hidden sm:flex flex-col items-end font-mono leading-none">
          <span className="text-sm text-ink-100">{now.toLocaleTimeString('en-IN', { hour12: false })}</span>
          <span className="text-[10px] text-ink-500 mt-1">
            {now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
          </span>
        </div>

        <Link
          to="/alerts"
          aria-label={`${unread} unread alerts`}
          className="relative w-9 h-9 rounded-xl bg-base-800 border border-base-border flex items-center justify-center hover:border-ink-700 transition-colors"
        >
          <Bell size={16} className="text-ink-300" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 bg-signal-coral text-white text-[10px] font-mono w-4 h-4 rounded-full flex items-center justify-center">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </Link>

        <Link
          to="/profile"
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-signal-violet to-signal-blue flex items-center justify-center font-display font-semibold text-sm hover:brightness-110 transition-all"
        >
          {initials(user?.name)}
        </Link>
      </div>
    </header>
  )
}
