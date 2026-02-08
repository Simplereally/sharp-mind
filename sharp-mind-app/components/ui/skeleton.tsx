import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div 
      className={cn('skeleton', className)} 
      aria-hidden="true"
      role="presentation"
    />
  );
}

export function SkeletonText({ className, lines = 1 }: SkeletonProps & { lines?: number }) {
  return (
    <div className={cn('space-y-2', className)} aria-hidden="true" role="presentation">
      {Array.from({ length: lines }).map((_, i) => (
        <div 
          key={i} 
          className={cn(
            'skeleton skeleton-text',
            i === lines - 1 && lines > 1 ? 'w-3/4' : 'w-full'
          )} 
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ className }: SkeletonProps) {
  return (
    <div 
      className={cn('skeleton skeleton-card p-6', className)} 
      aria-hidden="true"
      role="presentation"
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="skeleton skeleton-circle w-14 h-14 flex-shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-6 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
      </div>
      <div className="flex gap-2 mb-4">
        <div className="skeleton h-6 w-16 rounded-full" />
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-6 w-16 rounded-full" />
      </div>
      <div className="skeleton h-12 w-full rounded-xl" />
    </div>
  );
}

export function SkeletonGameGrid() {
  return (
    <div className="space-y-8" aria-label="Loading games..." role="status">
      <span className="sr-only">Loading games...</span>
      {/* Featured card skeleton */}
      <div className="skeleton skeleton-card p-8 min-h-[300px]">
        <div className="flex items-start gap-4 mb-6">
          <div className="skeleton skeleton-circle w-16 h-16 flex-shrink-0" />
          <div className="flex-1 space-y-3">
            <div className="skeleton h-8 w-2/3" />
            <div className="skeleton h-5 w-1/3" />
          </div>
        </div>
        <div className="space-y-2 mb-6">
          <div className="skeleton h-5 w-full" />
          <div className="skeleton h-5 w-4/5" />
        </div>
        <div className="flex gap-2 mb-6">
          <div className="skeleton h-7 w-20 rounded-full" />
          <div className="skeleton h-7 w-24 rounded-full" />
          <div className="skeleton h-7 w-20 rounded-full" />
        </div>
        <div className="skeleton h-14 w-full rounded-xl" />
      </div>
      
      {/* Regular card grid skeleton */}
      <div className="grid md:grid-cols-2 gap-5">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}

export function SkeletonLeaderboard() {
  return (
    <div className="space-y-4" aria-label="Loading leaderboard..." role="status">
      <span className="sr-only">Loading leaderboard...</span>
      {Array.from({ length: 10 }).map((_, i) => (
        <div 
          key={i} 
          className="skeleton h-16 w-full rounded-xl"
          style={{ opacity: 1 - i * 0.08 }}
        />
      ))}
    </div>
  );
}
