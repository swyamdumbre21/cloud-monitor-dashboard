import { useState } from 'react'
import { User, Mail, Shield, LogOut, Save, Calendar, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useTelemetry } from '../context/TelemetryContext.jsx'
import FormField from '../components/FormField.jsx'
import { useNavigate } from 'react-router-dom'
import { initials } from '../utils/format.js'

export default function Profile() {
  const { user, updateProfile, logout } = useAuth()
  const { servers } = useTelemetry()
  const navigate = useNavigate()
  const [name, setName] = useState(user?.name || '')
  const [role, setRole] = useState(user?.role || '')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  function handleSave(e) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Name can\u2019t be empty.')
      return
    }
    const result = updateProfile({ name: name.trim(), role: role.trim() })
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div className="flex flex-col gap-6 animate-rise max-w-3xl">
      <div className="panel p-6 flex flex-col sm:flex-row sm:items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-signal-violet to-signal-blue flex items-center justify-center font-display font-semibold text-xl shrink-0">
          {initials(user?.name)}
        </div>
        <div className="min-w-0">
          <h2 className="font-display font-semibold text-xl text-ink-100">{user?.name}</h2>
          <p className="text-sm text-ink-500">{user?.email}</p>
          <div className="flex flex-wrap items-center gap-3 mt-2">
            <span className="chip bg-signal-teal/10 border-signal-teal/25 text-signal-teal">{user?.role}</span>
            <span className="flex items-center gap-1 text-[11px] font-mono text-ink-500">
              <Calendar size={11} /> Member since {memberSince}
            </span>
          </div>
        </div>
        <button onClick={handleLogout} className="btn-ghost flex items-center gap-2 sm:ml-auto shrink-0 hover:border-signal-coral/40 hover:text-signal-coral">
          <LogOut size={14} />
          Sign out
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="panel p-4">
          <span className="label-eyebrow">Fleet size</span>
          <div className="font-mono text-xl font-semibold text-ink-100 mt-1.5">{servers.length}</div>
        </div>
        <div className="panel p-4">
          <span className="label-eyebrow">Online now</span>
          <div className="font-mono text-xl font-semibold text-signal-teal mt-1.5">
            {servers.filter((s) => s.status === 'online').length}
          </div>
        </div>
        <div className="panel p-4">
          <span className="label-eyebrow">Regions</span>
          <div className="font-mono text-xl font-semibold text-ink-100 mt-1.5">6</div>
        </div>
        <div className="panel p-4">
          <span className="label-eyebrow">Role</span>
          <div className="font-mono text-sm font-semibold text-ink-100 mt-2 truncate">{user?.role}</div>
        </div>
      </div>

      <form onSubmit={handleSave} className="panel p-6 flex flex-col gap-4">
        <span className="label-eyebrow">Profile settings</span>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Full name" icon={User} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" error={error && error.includes('Name') ? error : undefined} />
          <FormField label="Role / title" icon={Shield} value={role} onChange={(e) => setRole(e.target.value)} autoComplete="organization-title" />
        </div>
        <FormField label="Email" icon={Mail} value={user?.email || ''} disabled autoComplete="email" />
        {error && !error.includes('Name') && <p className="text-xs text-signal-coral -mt-1">{error}</p>}
        <div className="flex items-center gap-3">
          <button type="submit" className="btn-primary flex items-center gap-2 w-fit">
            {saved ? <Check size={14} /> : <Save size={14} />}
            {saved ? 'Saved' : 'Save changes'}
          </button>
          {saved && <span className="text-xs text-signal-teal">Profile updated</span>}
        </div>
      </form>
    </div>
  )
}
