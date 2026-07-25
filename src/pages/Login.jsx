import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, LogIn, Info } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/'

  const [email, setEmail] = useState('demo@signal.io')
  const [password, setPassword] = useState('demo1234')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    setTimeout(() => {
      const res = login(email, password)
      setLoading(false)
      if (!res.ok) setError(res.error)
      else navigate(from, { replace: true })
    }, 450)
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to Signal"
      subtitle="Monitor your fleet in real time."
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/signup" className="text-signal-teal hover:underline">Create one</Link>
        </>
      }
    >
      <div className="flex items-start gap-2 bg-signal-blue/10 border border-signal-blue/25 rounded-xl px-3 py-2.5 mb-5">
        <Info size={14} className="text-signal-blue mt-0.5 shrink-0" />
        <p className="text-xs text-ink-300 leading-relaxed">
          Demo credentials are pre-filled — just hit sign in. This is a local, simulated login for
          portfolio purposes.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          label="Email"
          icon={Mail}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          autoComplete="email"
          required
        />
        <FormField
          label="Password"
          icon={Lock}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete="current-password"
          error={error}
          required
        />

        <div className="flex justify-end -mt-1">
          <Link to="/forgot-password" className="text-xs text-ink-500 hover:text-signal-teal transition-colors">
            Forgot password?
          </Link>
        </div>

        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
          {loading ? (
            <span className="w-4 h-4 border-2 border-base-950/40 border-t-base-950 rounded-full animate-spin" />
          ) : (
            <LogIn size={15} />
          )}
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthLayout>
  )
}
