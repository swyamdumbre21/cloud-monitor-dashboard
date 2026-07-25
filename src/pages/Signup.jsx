import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, UserPlus } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function Signup() {
  const { signup } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  function validate() {
    const errs = {}
    if (!name.trim()) errs.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(email)) errs.email = 'Enter a valid email.'
    if (password.length < 8) errs.password = 'Use at least 8 characters.'
    if (confirm !== password) errs.confirm = 'Passwords don\u2019t match.'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    setTimeout(() => {
      const res = signup(name.trim(), email, password)
      setLoading(false)
      if (!res.ok) setErrors({ email: res.error })
      else navigate('/', { replace: true })
    }, 450)
  }

  return (
    <AuthLayout
      eyebrow="Get started"
      title="Create your account"
      subtitle="Set up monitoring for your infrastructure in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-signal-teal hover:underline">Sign in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <FormField
          label="Full name"
          icon={User}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Swayam Patil"
          autoComplete="name"
          error={errors.name}
        />
        <FormField
          label="Email"
          icon={Mail}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          autoComplete="email"
          error={errors.email}
        />
        <FormField
          label="Password"
          icon={Lock}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          error={errors.password}
        />
        <FormField
          label="Confirm password"
          icon={Lock}
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          placeholder="Re-enter password"
          autoComplete="new-password"
          error={errors.confirm}
        />

        <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 mt-1 disabled:opacity-60">
          {loading ? (
            <span className="w-4 h-4 border-2 border-base-950/40 border-t-base-950 rounded-full animate-spin" />
          ) : (
            <UserPlus size={15} />
          )}
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-[11px] text-ink-700 text-center leading-relaxed">
          Accounts are stored locally in your browser for this demo — no data leaves your device.
        </p>
      </form>
    </AuthLayout>
  )
}
