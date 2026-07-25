import { Radio } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function AuthLayout({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-base-950 flex items-center justify-center px-4 py-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-[0.4] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-base-950/40 to-base-950 pointer-events-none" />

      <div className="relative w-full max-w-[400px] animate-rise">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="relative w-9 h-9 rounded-lg bg-signal-teal/10 border border-signal-teal/30 flex items-center justify-center">
            <Radio size={17} className="text-signal-teal" />
            <span className="absolute inset-0 rounded-lg border border-signal-teal animate-pulseRing" />
          </div>
          <div className="text-left">
            <div className="font-display font-semibold text-[15px] tracking-tight leading-none">Signal</div>
            <div className="text-[10px] font-mono text-ink-500 tracking-wide mt-0.5">INFRA MONITOR</div>
          </div>
        </Link>

        <div className="panel p-7 sm:p-8">
          {eyebrow && <span className="label-eyebrow">{eyebrow}</span>}
          <h1 className="font-display font-semibold text-2xl text-ink-100 mt-1.5">{title}</h1>
          {subtitle && <p className="text-sm text-ink-500 mt-1.5 leading-relaxed">{subtitle}</p>}

          <div className="mt-6">{children}</div>
        </div>

        {footer && <div className="text-center mt-5 text-sm text-ink-500">{footer}</div>}
      </div>
    </div>
  )
}
