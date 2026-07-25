import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Radio } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

function AuthLoadingScreen() {
  // Branded loading state instead of a blank flash while we read the
  // session from localStorage on first load.
  return (
    <div className="min-h-screen bg-base-950 flex items-center justify-center">
      <div className="relative w-10 h-10 rounded-xl bg-signal-teal/10 border border-signal-teal/30 flex items-center justify-center">
        <Radio size={18} className="text-signal-teal" />
        <span className="absolute inset-0 rounded-xl border border-signal-teal animate-pulseRing" />
      </div>
    </div>
  )
}

export default function ProtectedRoute() {
  const { user, ready } = useAuth()
  const location = useLocation()

  if (!ready) return <AuthLoadingScreen />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
