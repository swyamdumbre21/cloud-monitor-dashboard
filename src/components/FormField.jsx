export default function FormField({ label, icon: Icon, error, ...props }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-ink-300">{label}</span>
      <div
        className={`flex items-center gap-2 bg-base-800/60 border rounded-xl px-3 py-2.5 transition-colors focus-within:border-signal-teal/50 ${
          error ? 'border-signal-coral/50' : 'border-base-border'
        } ${props.disabled ? 'opacity-50' : ''}`}
      >
        {Icon && <Icon size={15} className="text-ink-500 shrink-0" />}
        <input
          className="bg-transparent text-sm outline-none placeholder:text-ink-500 w-full text-ink-100 disabled:cursor-not-allowed"
          {...props}
        />
      </div>
      {error && <span className="text-xs text-signal-coral">{error}</span>}
    </label>
  )
}
