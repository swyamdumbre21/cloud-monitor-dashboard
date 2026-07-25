import { useState } from 'react'
import { Moon, Bell, Globe, RefreshCw, User, Check } from 'lucide-react'
import { Link } from 'react-router-dom'

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full transition-colors relative shrink-0 ${checked ? 'bg-signal-teal' : 'bg-base-700'}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-base-950 transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
    </button>
  )
}

function SettingRow({ icon: Icon, title, description, children }) {
  return (
    <div className="flex items-center gap-4 py-4">
      <div className="w-9 h-9 rounded-lg bg-base-800 border border-base-border flex items-center justify-center shrink-0">
        <Icon size={16} className="text-ink-300" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-ink-100">{title}</div>
        {description && <div className="text-xs text-ink-500 mt-0.5">{description}</div>}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

export default function Settings() {
  const [darkMode, setDarkMode] = useState(true)
  const [emailAlerts, setEmailAlerts] = useState(true)
  const [pushAlerts, setPushAlerts] = useState(false)
  const [language, setLanguage] = useState('English')
  const [refreshInterval, setRefreshInterval] = useState(3)
  const [saved, setSaved] = useState(false)

  function handleSave() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col gap-4 animate-rise max-w-2xl">
      <div className="panel p-6">
        <span className="label-eyebrow">Appearance</span>
        <div className="divide-y divide-base-border/60">
          <SettingRow icon={Moon} title="Dark theme" description="Signal is designed dark-first for a control-room feel">
            <Toggle checked={darkMode} onChange={setDarkMode} />
          </SettingRow>
        </div>
      </div>

      <div className="panel p-6">
        <span className="label-eyebrow">Notifications</span>
        <div className="divide-y divide-base-border/60">
          <SettingRow icon={Bell} title="Email alerts" description="Get notified by email when a critical alert fires">
            <Toggle checked={emailAlerts} onChange={setEmailAlerts} />
          </SettingRow>
          <SettingRow icon={Bell} title="Push notifications" description="Browser push notifications for warnings and above">
            <Toggle checked={pushAlerts} onChange={setPushAlerts} />
          </SettingRow>
        </div>
      </div>

      <div className="panel p-6">
        <span className="label-eyebrow">Preferences</span>
        <div className="divide-y divide-base-border/60">
          <SettingRow icon={Globe} title="Language" description="Interface display language">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-base-800 border border-base-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-signal-teal/50"
            >
              <option>English</option>
              <option>हिन्दी</option>
              <option>मराठी</option>
            </select>
          </SettingRow>
          <SettingRow icon={RefreshCw} title="Auto-refresh interval" description="How often live metrics update">
            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="bg-base-800 border border-base-border rounded-lg px-3 py-1.5 text-sm outline-none focus:border-signal-teal/50"
            >
              <option value={3}>3 seconds</option>
              <option value={5}>5 seconds</option>
              <option value={10}>10 seconds</option>
              <option value={30}>30 seconds</option>
            </select>
          </SettingRow>
          <SettingRow icon={User} title="Profile settings" description="Update your name, role, and email">
            <Link to="/profile" className="btn-ghost text-xs px-3 py-1.5">Edit profile</Link>
          </SettingRow>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} className="btn-primary flex items-center gap-2 w-fit">
          {saved && <Check size={14} />}
          {saved ? 'Saved' : 'Save settings'}
        </button>
        {saved && <span className="text-xs text-signal-teal">Preferences updated</span>}
      </div>
    </div>
  )
}
