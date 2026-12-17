/** Shown only on a cold, uncached first load (rare). Same shapes as the real cards. */
const Box = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-card bg-sf ${className}`} />
)

export function HomeSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading scores">
      <Box className="h-12 lg:w-[420px]" />
      <div className="grid gap-6 pt-2 lg:grid-cols-12">
        <div className="grid gap-4 md:grid-cols-2 lg:col-span-8">
          <Box className="h-64" />
          <Box className="hidden h-64 md:block" />
        </div>
        <div className="space-y-4 lg:col-span-4">
          <Box className="h-48" />
          <Box className="h-64" />
        </div>
      </div>
    </div>
  )
}

export function MatchSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading match">
      <Box className="h-52" />
      <Box className="h-12" />
      <div className="grid gap-4 md:grid-cols-2">
        <Box className="h-40" />
        <Box className="h-40" />
      </div>
    </div>
  )
}

export function ListSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: 6 }, (_, i) => (
        <Box key={i} className="h-36" />
      ))}
    </div>
  )
}
