'use client';

import { useEffect, useState, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Clock, Trophy, Sparkles } from 'lucide-react';

interface GameWrapperProps {
  gameId: string;
  title: string;
  timeLimit: number | null;
  maxScore: number;
  currentScore: number;
  progress: number; // 0-1
  children: React.ReactNode;
  onTimeUp?: () => void;
}

export function GameWrapper({
  gameId,
  title,
  timeLimit,
  maxScore,
  currentScore,
  progress,
  children,
  onTimeUp,
}: GameWrapperProps) {
  const [timeRemaining, setTimeRemaining] = useState(timeLimit || 0);
  const hasTimeLimit = timeLimit !== null && timeLimit > 0;
  const announcerRef = useRef<HTMLDivElement>(null);
  const lastAnnouncedRef = useRef<number>(timeLimit || 0);

  useEffect(() => {
    if (!hasTimeLimit) return;

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          onTimeUp?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [hasTimeLimit, onTimeUp]);

  // Announce time warnings to screen readers
  useEffect(() => {
    if (!hasTimeLimit || !announcerRef.current) return;
    
    // Announce at 30 seconds, 10 seconds, and 5 seconds
    const warningTimes = [30, 10, 5];
    if (warningTimes.includes(timeRemaining) && timeRemaining < lastAnnouncedRef.current) {
      announcerRef.current.textContent = `${timeRemaining} seconds remaining`;
      lastAnnouncedRef.current = timeRemaining;
    }
    
    if (timeRemaining === 0 && lastAnnouncedRef.current > 0) {
      announcerRef.current.textContent = 'Time is up!';
      lastAnnouncedRef.current = 0;
    }
  }, [timeRemaining, hasTimeLimit]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerClass = () => {
    if (!hasTimeLimit) return 'text-white';
    if (timeRemaining <= 10) return 'timer--critical';
    if (timeRemaining <= 30) return 'timer--warning';
    return 'text-white';
  };

  const getProgressVariant = () => {
    if (!hasTimeLimit) return 'default';
    if (timeRemaining <= 10) return 'error';
    if (timeRemaining <= 30) return 'warning';
    return 'default';
  };

  const progressPercentage = Math.round(progress * 100);

  return (
    <div className="bg-white rounded-2xl shadow-warm-lg border border-amber-200/60 overflow-hidden">
      {/* Screen reader announcer for time warnings */}
      <div 
        ref={announcerRef}
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
      />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 text-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="flex items-center gap-2 font-display text-xl sm:text-2xl font-bold">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-amber-200" aria-hidden="true" />
            {title}
          </h2>
          
          <div className="flex items-center gap-4 sm:gap-6">
            {/* Score */}
            <div 
              className="flex items-center gap-2 bg-white/15 rounded-xl px-3 py-2 backdrop-blur-sm"
              role="status"
              aria-label={`Current score: ${currentScore} out of ${maxScore}`}
            >
              <Trophy className="h-5 w-5 text-amber-200" aria-hidden="true" />
              <span className="font-bold text-lg">
                {currentScore}<span className="text-amber-200/80" aria-hidden="true">/{maxScore}</span>
              </span>
            </div>

            {/* Timer */}
            {hasTimeLimit && (
              <div 
                className={cn(
                  'flex items-center gap-2 timer rounded-xl px-3 py-2',
                  timeRemaining <= 10 ? 'bg-rose-500/80' : timeRemaining <= 30 ? 'bg-orange-500/80' : 'bg-white/15',
                  getTimerClass()
                )}
                role="timer"
                aria-label={`Time remaining: ${Math.floor(timeRemaining / 60)} minutes ${timeRemaining % 60} seconds`}
              >
                <Clock className={cn(
                  'h-5 w-5',
                  timeRemaining <= 10 ? 'animate-pulse' : ''
                )} aria-hidden="true" />
                <span className="font-bold font-mono text-lg" aria-hidden="true">
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div 
          className="bg-white/20 rounded-full p-0.5"
          role="progressbar"
          aria-valuenow={progressPercentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Game progress: ${progressPercentage}%`}
        >
          <Progress 
            value={progress * 100} 
            variant={getProgressVariant()}
            className="h-2.5 bg-transparent" 
          />
        </div>
      </div>

      {/* Game content */}
      <div className="p-5 sm:p-8">{children}</div>
    </div>
  );
}
