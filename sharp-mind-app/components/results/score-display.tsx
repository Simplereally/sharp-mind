'use client';

import { cn } from '@/lib/utils';
import { Trophy, Star, Target, Flame } from 'lucide-react';

interface ScoreDisplayProps {
  score: number;
  maxScore: number;
  title: string;
  subtitle?: string;
  resultMessage: string;
  className?: string;
}

export function ScoreDisplay({
  score,
  maxScore,
  title,
  subtitle,
  resultMessage,
  className,
}: ScoreDisplayProps) {
  const percentage = Math.round((score / maxScore) * 100);

  const getGrade = () => {
    if (percentage >= 90) return { icon: Trophy, label: 'Excellent!', color: 'text-amber-500' };
    if (percentage >= 80) return { icon: Star, label: 'Great Job!', color: 'text-mind-500' };
    if (percentage >= 60) return { icon: Target, label: 'Good Effort!', color: 'text-green-500' };
    return { icon: Flame, label: 'Keep Trying!', color: 'text-orange-500' };
  };

  const grade = getGrade();
  const Icon = grade.icon;

  return (
    <div className={cn('text-center', className)}>
      {/* Icon */}
      <div className="mb-4">
        <div
          className={cn(
            'inline-flex items-center justify-center w-20 h-20 rounded-full',
            percentage >= 90 ? 'bg-amber-100' : 'bg-mind-100'
          )}
        >
          <Icon className={cn('w-10 h-10', grade.color)} />
        </div>
      </div>

      {/* Grade label */}
      <h2 className={cn('font-display text-2xl font-bold mb-2', grade.color)}>
        {grade.label}
      </h2>

      {/* Title */}
      <h3 className="font-display text-xl text-mind-900 mb-1">{title}</h3>
      {subtitle && <p className="text-mind-500 mb-4">{subtitle}</p>}

      {/* Score circle */}
      <div className="relative inline-flex items-center justify-center mb-4">
        <svg className="w-32 h-32 transform -rotate-90" aria-label={`Score: ${percentage}%`} role="img">
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-mind-200"
          />
          <circle
            cx="64"
            cy="64"
            r="56"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 56}`}
            strokeDashoffset={`${2 * Math.PI * 56 * (1 - percentage / 100)}`}
            strokeLinecap="round"
            className={cn(
              'transition-all duration-1000',
              percentage >= 90
                ? 'text-amber-500'
                : percentage >= 60
                  ? 'text-correct'
                  : 'text-mind-500'
            )}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-mind-900">{percentage}%</span>
        </div>
      </div>

      {/* Score details */}
      <p className="text-lg text-mind-600 mb-4">
        {score} out of {maxScore} points
      </p>

      {/* Result message */}
      <p className="text-mind-700 max-w-md mx-auto">{resultMessage}</p>
    </div>
  );
}
