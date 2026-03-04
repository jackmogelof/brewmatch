export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-white rounded-xl p-5 shadow-card ${className}`}>
      <div className="skeleton h-4 w-3/4 rounded-full mb-3" />
      <div className="skeleton h-3 w-1/2 rounded-full mb-4" />
      <div className="skeleton h-3 w-full rounded-full mb-2" />
      <div className="skeleton h-3 w-5/6 rounded-full" />
    </div>
  )
}

export function SkeletonText({ lines = 3 }: { lines?: number }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`skeleton h-3 rounded-full ${i === lines - 1 ? 'w-4/6' : 'w-full'}`}
        />
      ))}
    </div>
  )
}

export function SkeletonEmployeeCard() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-card">
      <div className="flex items-center gap-3 mb-4">
        <div className="skeleton w-12 h-12 rounded-full" />
        <div className="flex-1">
          <div className="skeleton h-4 w-1/2 rounded-full mb-2" />
          <div className="skeleton h-3 w-3/4 rounded-full" />
        </div>
      </div>
      <div className="skeleton h-3 w-full rounded-full mb-2" />
      <div className="skeleton h-3 w-4/5 rounded-full mb-4" />
      <div className="flex gap-2">
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-6 w-16 rounded-full" />
      </div>
    </div>
  )
}
