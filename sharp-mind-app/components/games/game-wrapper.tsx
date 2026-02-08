'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { Clock, Trophy } from 'lucide-react';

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

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimerClass = () => {
    if (!hasTimeLimit) return '';
    if (timeRemaining <= 10) return 'timer--critical';
    if (timeRemaining <= 30) return 'timer--warning';
    return '';
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-mind-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-mind-500 to-mind-600 text-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-semibold">{title}</h2>
          <div className="flex items-center gap-4">
            {/* Score */}
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5" />
              <span className="font-bold">
                {currentScore}/{maxScore}
              </span>
            </div>

            {/* Timer */}
            {hasTimeLimit && (
              <div className={cn('flex items-center gap-2 timer', getTimerClass())}>
                <Clock className="h-5 w-5" />
                <span className="font-bold font-mono">
                  {formatTime(timeRemaining)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <Progress value={progress * 100} className="h-2 bg-mind-400" />
      </div>

      {/* Game content */}
      <div className="p-6">{children}</div>
    </div>
  );
}
