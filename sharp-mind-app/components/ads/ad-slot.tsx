import { cn } from '@/lib/utils';

interface AdSlotProps {
  position: 'header' | 'between-games' | 'results' | 'sidebar';
  className?: string;
}

export function AdSlot({ position, className }: AdSlotProps) {
  // In production, this would fetch from database or ad network
  // For now, render a placeholder
  
  const sizeClasses: Record<string, string> = {
    header: 'h-24 md:h-28',
    'between-games': 'h-32 md:h-36',
    results: 'h-64 md:h-72',
    sidebar: 'h-64',
  };

  return (
    <div
      className={cn(
        'bg-mind-100 rounded-xl flex items-center justify-center text-mind-400 border border-dashed border-mind-300',
        sizeClasses[position],
        className
      )}
      data-ad-position={position}
    >
      <span className="text-sm">Advertisement</span>
    </div>
  );
}
