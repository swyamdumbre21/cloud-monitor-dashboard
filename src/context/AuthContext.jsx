import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)

const USERS_KEY = 'signal_auth_users'
const SESSION_KEY = 'signal_auth_session'

const DEMO_USER = {
  name: 'Swayam dumbre',
  email: 'demo@signal.io',
  password: 'demo1234',
  role: 'Infrastructure Analyst',
  createdAt: Date.now() - 1000 * 60 * 60 * 24 * 42,
}

const STORAGE_ERROR =
  'Could not save to this browser\u2019s local storage. It may be full, or storage may be disabled (e.g. private browsing).'

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (!raw) {
      localStorage.setItem(USERS_KEY, JSON.stringify([DEMO_USER]))
      return [DEMO_USER]
    }
    return JSON.parse(raw)
  } catch {
    // Corrupt JSON, storage disabled, or quota exceeded — fall back to the
    // demo account so the app still works, just without persistence.
    return [DEMO_USER]
  }
}

/** Returns true on success. Never throws — callers check the return value. */
function writeUsers(users) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
    return true
  } catch {
    return false
  }
}

/** Returns true on success. Never throws — callers check the return value. */
function writeSession(session) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    return true
  } catch {
    return false
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    readUsers() // seed demo account on first load
    try {
      const raw = localStorage.getItem(SESSION_KEY)
      if (raw) setUser(JSON.parse(raw))
    } catch {
      // Corrupt or inaccessible session — treat as signed out rather than crashing.
    }
    setReady(true)
  }, [])

  const login = useCallback((email, password) => {
    const users = readUsers()
    const match = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    )
    if (!match) return { ok: false, error: 'Incorrect email or password.' }
    const session = { name: match.name, email: match.email, role: match.role, createdAt: match.createdAt }
    if (!writeSession(session)) return { ok: false, error: STORAGE_ERROR }
    setUser(session)
    return { ok: true }
  }, [])

  const signup = useCallback((name, email, password) => {
    const users = readUsers()
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    const newUser = { name, email: email.trim(), password, role: 'Infrastructure Analyst', createdAt: Date.now() }
    if (!writeUsers([...users, newUser])) return { ok: false, error: STORAGE_ERROR }
    const session = { name: newUser.name, email: newUser.email, role: newUser.role, createdAt: newUser.createdAt }
    if (!writeSession(session)) return { ok: false, error: STORAGE_ERROR }
    setUser(session)
    return { ok: true }
  }, [])

  const requestPasswordReset = useCallback((email) => {
    const users = readUsers()
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    // Demo only — no email is actually sent. We still return ok:true for
    // unknown emails so the flow doesn't leak which addresses are registered.
    return { ok: true, exists }
  }, [])

  const resetPassword = useCallback((email, newPassword) => {
    const users = readUsers()
    const idx = users.findIndex((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (idx === -1) return { ok: false, error: 'No account found for that email.' }
    const next = [...users]
    next[idx] = { ...next[idx], password: newPassword }
    if (!writeUsers(next)) return { ok: false, error: STORAGE_ERROR }
    return { ok: true }
  }, [])

  const updateProfile = useCallback((patch) => {
    if (!user) return { ok: false, error: 'Not signed in.' }
    const users = readUsers()
    const idx = users.findIndex((u) => u.email.toLowerCase() === user.email.toLowerCase())
    let ok = true
    if (idx !== -1) {
      const next = [...users]
      next[idx] = { ...next[idx], ...patch }
      ok = writeUsers(next)
    }
    const session = { ...user, ...patch }
    ok = writeSession(session) && ok
    setUser(session)
    return ok ? { ok: true } : { ok: false, error: STORAGE_ERROR }
  }, [user])

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(SESSION_KEY)
    } catch {
      // Storage inaccessible — clearing in-memory state below is still
      // enough to sign the user out of this session.
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, ready, login, signup, logout, requestPasswordReset, resetPassword, updateProfile }),
    [user, ready, login, signup, logout, requestPasswordReset, resetPassword, updateProfile]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
