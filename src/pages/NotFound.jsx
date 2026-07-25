import { Link } from 'react-router-dom'
import { RadioTower, ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 gap-4">
      <div className="w-16 h-16 rounded-2xl bg-signal-coral/10 border border-signal-coral/25 flex items-center justify-center">
        <RadioTower size={26} className="text-signal-coral" />
      </div>
      <div>
        <h1 className="font-display font-semibold text-3xl text-ink-100">404</h1>
        <p className="text-sm text-ink-500 mt-1">This node doesn't exist on the map.</p>
      </div>
      <Link to="/" className="btn-primary flex items-center gap-2 mt-2">
        <ArrowLeft size={14} />
        Back to dashboard
      </Link>
    </div>
  )
}
