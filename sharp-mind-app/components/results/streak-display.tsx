'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useGameStore } from '@/stores/game-store';
import { Flame, Calendar, Trophy, Sparkles } from 'lucide-react';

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
        <Flame className="h-5 w-5 text-warm-300" />
        <span className="text-warm-300">--</span>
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
      container: 'gap-5 p-5 sm:p-6 bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 rounded-2xl border border-amber-200/60 shadow-warm',
      icon: 'h-8 w-8',
      text: 'text-2xl sm:text-3xl font-bold',
    },
  };

  const classes = sizeClasses[size];

  if (localStreak === 0) {
    return (
      <div className={cn('flex items-center', classes.container, className)}>
        <div className="flex items-center gap-3 text-warm-400">
          <div className="relative">
            <Flame className={cn(classes.icon, 'text-warm-300')} />
          </div>
          <div>
            <span className={cn(classes.text, 'text-warm-500')}>Start your streak!</span>
            {size === 'lg' && (
              <p className="text-sm text-warm-400 mt-0.5">Complete a game to begin</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-wrap items-center', classes.container, className)}>
      {/* Streak count */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <Flame
            className={cn(
              classes.icon,
              'text-streak',
              playedToday && 'streak-fire'
            )}
          />
          {playedToday && (
            <div className="absolute inset-0 blur-md bg-orange-400/40 rounded-full -z-10" />
          )}
        </div>
        <div>
          <span className={cn(classes.text, 'text-gradient-amber')}>
            {localStreak} day{localStreak !== 1 ? 's' : ''}
          </span>
          {size === 'lg' && (
            <p className="text-sm text-warm-500 font-medium">
              {playedToday ? 'Keep it going!' : 'Play today to continue!'}
            </p>
          )}
        </div>
      </div>

      {/* Divider for large size */}
      {size === 'lg' && (
        <div className="hidden sm:block w-px h-12 bg-amber-200 mx-2" />
      )}

      {/* Today's progress */}
      {size === 'lg' && (
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-amber-200 shadow-warm-sm">
            <Calendar className="h-5 w-5 text-amber-600" />
          </div>
          <div>
            <span className="text-lg font-semibold text-warm-800">
              {todaysCount > 0
                ? `${todaysCount} game${todaysCount !== 1 ? 's' : ''}`
                : 'No games yet'}
            </span>
            <p className="text-sm text-warm-500">played today</p>
          </div>
        </div>
      )}

      {/* Milestone badges */}
      {size === 'lg' && localStreak >= 7 && (
        <div className="flex items-center gap-2 ml-auto mt-4 sm:mt-0">
          {localStreak >= 7 && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-bold rounded-full shadow-warm-sm"
              title="7 Day Streak"
            >
              <Flame className="h-4 w-4" />
              7+
            </div>
          )}
          {localStreak >= 30 && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white text-sm font-bold rounded-full shadow-warm-sm animate-glow"
              title="30 Day Streak"
            >
              <Trophy className="h-4 w-4" />
              30+
            </div>
          )}
          {localStreak >= 100 && (
            <div
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 text-white text-sm font-bold rounded-full shadow-warm-sm animate-glow"
              title="100 Day Streak - Legend!"
            >
              <Sparkles className="h-4 w-4" />
              100+
            </div>
          )}
        </div>
      )}
    </div>
  );
}
