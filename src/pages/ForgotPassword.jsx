import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Send, CheckCircle2, KeyRound } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function ForgotPassword() {
  const { requestPasswordReset, resetPassword } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState('request') // request -> sent -> reset -> done
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleRequest(e) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      requestPasswordReset(email)
      setLoading(false)
      setStep('sent')
    }, 500)
  }

  function handleReset(e) {
    e.preventDefault()
    if (password.length < 8) return setError('Use at least 8 characters.')
    if (password !== confirm) return setError('Passwords don\u2019t match.')
    setError('')
    setLoading(true)
    setTimeout(() => {
      const res = resetPassword(email, password)
      setLoading(false)
      if (!res.ok) setError(res.error)
      else setStep('done')
    }, 500)
  }

  if (step === 'request') {
    return (
      <AuthLayout
        eyebrow="Account recovery"
        title="Reset your password"
        subtitle="Enter the email on your account and we'll send you a reset link."
        footer={<Link to="/login" className="text-signal-teal hover:underline">Back to sign in</Link>}
      >
        <form onSubmit={handleRequest} className="flex flex-col gap-4">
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
          <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
            {loading ? (
              <span className="w-4 h-4 border-2 border-base-950/40 border-t-base-950 rounded-full animate-spin" />
            ) : (
              <Send size={14} />
            )}
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      </AuthLayout>
    )
  }

  if (step === 'sent') {
    return (
      <AuthLayout eyebrow="Check your inbox" title="Reset link sent" subtitle={`We've sent a reset link to ${email} (simulated for this demo).`}>
        <div className="flex flex-col items-center text-center gap-4 py-2">
          <div className="w-14 h-14 rounded-2xl bg-signal-teal/10 border border-signal-teal/25 flex items-center justify-center">
            <CheckCircle2 size={26} className="text-signal-teal" />
          </div>
          <p className="text-xs text-ink-500 leading-relaxed max-w-[280px]">
            Since this is a demo with no email server, you can continue directly to set a new password.
          </p>
          <button onClick={() => setStep('reset')} className="btn-primary flex items-center gap-2">
            <KeyRound size={14} />
            Continue to reset password
          </button>
          <Link to="/login" className="text-xs text-ink-500 hover:text-signal-teal transition-colors">Back to sign in</Link>
        </div>
      </AuthLayout>
    )
  }

  if (step === 'reset') {
    return (
      <AuthLayout eyebrow="Almost done" title="Set a new password" subtitle={`Choose a new password for ${email}.`}>
        <form onSubmit={handleReset} className="flex flex-col gap-4">
          <FormField
            label="New password"
            icon={Lock}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={error && error.includes('8') ? error : undefined}
          />
          <FormField
            label="Confirm new password"
            icon={Lock}
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Re-enter new password"
            autoComplete="new-password"
            error={error && error.includes('match') ? error : undefined}
          />
          {error && !error.includes('8') && !error.includes('match') && (
            <p className="text-xs text-signal-coral -mt-2">{error}</p>
          )}
          <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
            {loading ? (
              <span className="w-4 h-4 border-2 border-base-950/40 border-t-base-950 rounded-full animate-spin" />
            ) : (
              <KeyRound size={14} />
            )}
            {loading ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </AuthLayout>
    )
  }

  // done
  return (
    <AuthLayout eyebrow="Success" title="Password updated" subtitle="You can now sign in with your new password.">
      <div className="flex flex-col items-center text-center gap-4 py-2">
        <div className="w-14 h-14 rounded-2xl bg-signal-teal/10 border border-signal-teal/25 flex items-center justify-center">
          <CheckCircle2 size={26} className="text-signal-teal" />
        </div>
        <button onClick={() => navigate('/login')} className="btn-primary">Back to sign in</button>
      </div>
    </AuthLayout>
  )
}
