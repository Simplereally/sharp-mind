'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/stores/game-store';
import { Flame, Calendar, Trophy } from 'lucide-react';

interface StreakDisplayProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StreakDisplay({ className, size = 'md' }: StreakDisplayProps) {
  const { localStreak, lastPlayedDate, getTodaysCompletedCount } = useGameStore();
  const [mounted, setMounted] = useState(false);

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <Flame className="h-5 w-5 text-mind-300" />
        <span className="text-mind-300">--</span>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const playedToday = lastPlayedDate === today;
  const todaysCount = getTodaysCompletedCount();

  const sizeClasses = {
    sm: {
      container: 'gap-2',
      icon: 'h-5 w-5',
      text: 'text-lg font-bold',
    },
    md: {
      container: 'gap-3',
      icon: 'h-6 w-6',
      text: 'text-xl font-bold',
    },
    lg: {
      container: 'gap-4 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200',
      icon: 'h-8 w-8',
      text: 'text-2xl font-bold',
    },
  };

  const classes = sizeClasses[size];

  if (localStreak === 0) {
    return (
      <div className={cn('flex items-center', classes.container, className)}>
        <div className="flex items-center gap-2 text-mind-400">
          <Flame className={classes.icon} />
          <span className={classes.text}>Start your streak!</span>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center', classes.container, className)}>
      {/* Streak count */}
      <div className="flex items-center gap-2">
        <Flame
          className={cn(
            classes.icon,
            'text-streak',
            playedToday && 'streak-fire'
          )}
        />
        <span className={cn(classes.text, 'text-streak')}>
          {localStreak} day{localStreak !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Today's progress */}
      {size === 'lg' && (
        <>
          <div className="w-px h-8 bg-amber-200" />
          <div className="flex items-center gap-2 text-mind-600">
            <Calendar className="h-5 w-5" />
            <span>
              {todaysCount > 0
                ? `${todaysCount} game${todaysCount !== 1 ? 's' : ''} today`
                : 'Play today to keep streak!'}
            </span>
          </div>
        </>
      )}

      {/* Milestone badges */}
      {size === 'lg' && localStreak >= 7 && (
        <div className="flex items-center gap-1 ml-auto">
          {localStreak >= 7 && (
            <div
              className="px-2 py-1 bg-amber-500 text-white text-xs font-bold rounded-full"
              title="7 Day Streak"
            >
              🔥 7+
            </div>
          )}
          {localStreak >= 30 && (
            <div
              className="px-2 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full"
              title="30 Day Streak"
            >
              🏆 30+
            </div>
          )}
        </div>
      )}
    </div>
  );
}
