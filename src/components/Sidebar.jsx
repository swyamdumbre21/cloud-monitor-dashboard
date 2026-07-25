import { NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Server, BellRing, LineChart, Radio, User, LogOut, ScrollText, Gauge, Settings as SettingsIcon, X } from 'lucide-react'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { initials } from '../utils/format.js'

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/servers', label: 'Servers', icon: Server },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/analytics', label: 'Analytics', icon: LineChart },
  { to: '/logs', label: 'Logs', icon: ScrollText },
  { to: '/performance', label: 'Performance', icon: Gauge },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2 mb-8">
      <div className="relative w-8 h-8 rounded-lg bg-signal-teal/10 border border-signal-teal/30 flex items-center justify-center">
        <Radio size={16} className="text-signal-teal" />
        <span className="absolute inset-0 rounded-lg border border-signal-teal animate-pulseRing" />
      </div>
      <div>
        <div className="font-display font-semibold text-[15px] tracking-tight leading-none">Signal</div>
        <div className="text-[10px] font-mono text-ink-500 tracking-wide mt-0.5">INFRA MONITOR</div>
      </div>
    </div>
  )
}

// Shared nav content rendered inside both the persistent desktop sidebar
// and the mobile slide-in drawer, so the two never drift out of sync.
function SidebarContent({ onNavigate }) {
  const { servers } = useTelemetry()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const onlineCount = servers.filter((s) => s.status === 'online').length

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <Brand />

      <nav className="flex flex-col gap-1">
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-signal-teal/10 text-signal-teal border border-signal-teal/20'
                  : 'text-ink-500 hover:text-ink-100 hover:bg-base-800 hover:translate-x-0.5 border border-transparent'
              }`
            }
          >
            <Icon size={17} strokeWidth={2} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto flex flex-col gap-3">
        <div className="panel p-3.5">
          <div className="flex items-center justify-between mb-2">
            <span className="label-eyebrow">Fleet status</span>
            <span className="relative flex h-2 w-2">
              <span className="animate-pulseRing absolute inline-flex h-full w-full rounded-full bg-signal-teal" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-signal-teal" />
            </span>
          </div>
          <div className="font-mono text-2xl font-semibold text-ink-100">
            {onlineCount}<span className="text-ink-500 text-base">/{servers.length}</span>
          </div>
          <div className="text-[11px] text-ink-500 mt-0.5">servers online</div>
        </div>

        <NavLink
          to="/profile"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-2.5 px-3 py-2.5 rounded-xl border transition-all ${
              isActive
                ? 'bg-signal-teal/10 border-signal-teal/20'
                : 'bg-base-800/60 border-base-border hover:border-ink-700'
            }`
          }
        >
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-signal-violet to-signal-blue flex items-center justify-center font-display font-semibold text-[11px] shrink-0">
            {initials(user?.name)}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-medium text-ink-100 truncate">{user?.name || 'Profile'}</div>
            <div className="text-[10px] text-ink-500 truncate">{user?.email}</div>
          </div>
          <User size={14} className="text-ink-500 shrink-0" />
        </NavLink>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-ink-500 hover:text-signal-coral hover:bg-signal-coral/5 transition-all text-xs font-medium"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </>
  )
}

export default function Sidebar({ mobileOpen = false, onCloseMobile = () => {} }) {
  return (
    <>
      {/* Persistent desktop sidebar */}
      <aside className="hidden md:flex w-[220px] shrink-0 flex-col border-r border-base-border bg-base-900/50 backdrop-blur-xl px-4 py-6">
        <SidebarContent />
      </aside>

      {/* Mobile slide-in drawer — the app was previously unusable below the
          md breakpoint since the sidebar was simply hidden with no
          alternative way to navigate. */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40">
          <button
            aria-label="Close navigation"
            className="absolute inset-0 bg-base-950/70 backdrop-blur-sm animate-fadeScale"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-[260px] h-full flex flex-col bg-base-900 border-r border-base-border px-4 py-6 animate-rise">
            <button
              onClick={onCloseMobile}
              aria-label="Close navigation"
              className="absolute top-5 right-3 w-7 h-7 rounded-lg bg-base-800 border border-base-border flex items-center justify-center text-ink-500 hover:text-ink-100"
            >
              <X size={14} />
            </button>
            <SidebarContent onNavigate={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  )
}
