export function SkeletonBlock({ className = '', style }) {
  return <div className={`skeleton ${className}`} style={style} />
}

export function SkeletonMetricCard() {
  return (
    <div className="panel p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <SkeletonBlock className="w-8 h-8 rounded-lg" />
        <SkeletonBlock className="w-10 h-3 rounded" />
      </div>
      <div className="flex flex-col gap-2">
        <SkeletonBlock className="w-20 h-2.5 rounded" />
        <SkeletonBlock className="w-16 h-6 rounded" />
      </div>
      <SkeletonBlock className="w-full h-1.5 rounded-full" />
      <SkeletonBlock className="w-full h-8 rounded" />
    </div>
  )
}

export function SkeletonChartPanel({ height = 220 }) {
  return (
    <div className="panel p-4 flex flex-col gap-3">
      <SkeletonBlock className="w-32 h-2.5 rounded" />
      <SkeletonBlock className="w-full rounded-lg" style={{ height }} />
    </div>
  )
}

export function SkeletonTableRow({ cols = 8 }) {
  return (
    <tr className="border-b border-base-border/60">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3.5">
          <SkeletonBlock className="h-3.5 rounded w-full max-w-[90px]" />
        </td>
      ))}
    </tr>
  )
}

export function SkeletonListRow() {
  return (
    <div className="panel p-4 flex items-start gap-3">
      <SkeletonBlock className="w-8 h-8 rounded-lg shrink-0" />
      <div className="flex-1 flex flex-col gap-2">
        <SkeletonBlock className="w-1/3 h-3.5 rounded" />
        <SkeletonBlock className="w-2/3 h-3 rounded" />
      </div>
    </div>
  )
}

export function SkeletonLogRow() {
  return (
    <div className="flex items-center gap-3 px-4 py-2.5 border-b border-base-border/50">
      <SkeletonBlock className="h-3 w-[76px] rounded" />
      <SkeletonBlock className="h-3 w-3 rounded-full" />
      <SkeletonBlock className="h-3 w-16 rounded" />
      <SkeletonBlock className="h-3 w-28 rounded" />
      <SkeletonBlock className="h-3 flex-1 rounded" />
    </div>
  )
}
