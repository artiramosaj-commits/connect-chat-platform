interface SkeletonProps {
  className?: string
  width?: string
  height?: string
  rounded?: boolean
}

export function Skeleton({ className = '', width, height, rounded = true }: SkeletonProps) {
  return (
    <div
      className={`skeleton-shimmer ${rounded ? 'rounded-md' : ''} ${className}`}
      style={{ width, height }}
    />
  )
}

export function MessageSkeleton() {
  return (
    <div className="flex gap-3 p-3">
      <Skeleton width="36px" height="36px" />
      <div className="flex-1 space-y-2">
        <div className="flex gap-2 items-center">
          <Skeleton width="120px" height="14px" />
          <Skeleton width="60px" height="10px" />
        </div>
        <Skeleton width="80%" height="14px" />
        <Skeleton width="40%" height="14px" />
      </div>
    </div>
  )
}

export function ServerCardSkeleton() {
  return (
    <div className="p-5 border border-[var(--border-color)] rounded-md bg-[var(--bg-elevated)]">
      <Skeleton width="48px" height="48px" />
      <div className="mt-3 space-y-2">
        <Skeleton width="70%" height="14px" />
        <Skeleton width="50%" height="10px" />
      </div>
    </div>
  )
}

export function ChannelListSkeleton() {
  return (
    <div className="space-y-2 p-3">
      {[1,2,3,4,5].map(i => (
        <div key={i} className="flex items-center gap-2">
          <Skeleton width="16px" height="16px" />
          <Skeleton width={`${40 + i * 15}%`} height="14px" />
        </div>
      ))}
    </div>
  )
}

export function FriendListSkeleton() {
  return (
    <div className="space-y-1 p-3">
      {[1,2,3,4].map(i => (
        <div key={i} className="flex items-center gap-3 p-2">
          <Skeleton width="40px" height="40px" />
          <div className="flex-1 space-y-1">
            <Skeleton width="160px" height="14px" />
            <Skeleton width="100px" height="10px" />
          </div>
        </div>
      ))}
    </div>
  )
}

export function StatsCardSkeleton() {
  return (
    <div className="p-6 border border-[var(--border-color)] rounded-md bg-[var(--bg-elevated)]">
      <Skeleton width="60px" height="12px" />
      <div className="mt-2">
        <Skeleton width="80px" height="28px" />
      </div>
    </div>
  )
}
