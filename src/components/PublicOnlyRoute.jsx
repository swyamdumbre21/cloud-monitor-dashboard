import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/**
 * Wraps routes that should only be reachable while signed out (login,
 * signup, forgot password). Previously a signed-in user could still
 * navigate straight to /login and see the form again instead of being
 * sent back to the dashboard.
 */
export default function PublicOnlyRoute({ children }) {
  const { user, ready } = useAuth()

  if (!ready) return null
  if (user) return <Navigate to="/" replace />

  return children
}
