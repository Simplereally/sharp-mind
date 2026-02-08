'use client';

import { useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Trophy, Star, Target, Sparkles } from 'lucide-react';

interface ScoreDisplayProps {
  score: number;
  maxScore: number;
  title: string;
  subtitle?: string;
  resultMessage: string;
  className?: string;
}

// Confetti colors matching our warm palette
const CONFETTI_COLORS = ['#FBBF24', '#F59E0B', '#EA580C', '#14B8A6', '#059669', '#EC4899', '#8B5CF6'];

function ConfettiParticle({ color, delay, left }: { color: string; delay: number; left: number }) {
  return (
    <div
      className="confetti-particle"
      style={{
        backgroundColor: color,
        left: `${left}%`,
        animationDelay: `${delay}s`,
        borderRadius: Math.random() > 0.5 ? '50%' : '2px',
        transform: `rotate(${Math.random() * 360}deg)`,
      }}
      aria-hidden="true"
    />
  );
}

function Confetti() {
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    delay: Math.random() * 0.5,
    left: Math.random() * 100,
  }));

  return (
    <div className="confetti-container" role="presentation" aria-hidden="true">
      {particles.map((p) => (
        <ConfettiParticle key={p.id} color={p.color} delay={p.delay} left={p.left} />
      ))}
    </div>
  );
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
  const isPerfectScore = percentage === 100;
  const [showConfetti, setShowConfetti] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);

  // Trigger celebration for perfect scores
  useEffect(() => {
    if (isPerfectScore) {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        setShowConfetti(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isPerfectScore]);

  // Mark animation as complete after initial load
  useEffect(() => {
    const timer = setTimeout(() => setAnimationComplete(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const getGrade = useCallback(() => {
    if (percentage >= 90) return { 
      icon: Trophy, 
      label: isPerfectScore ? 'Perfect Score!' : 'Excellent!', 
      color: 'text-amber-600',
      bgColor: 'bg-gradient-to-br from-amber-100 to-amber-200',
      ringColor: 'ring-amber-300'
    };
    if (percentage >= 80) return { 
      icon: Star, 
      label: 'Great Job!', 
      color: 'text-teal-600',
      bgColor: 'bg-gradient-to-br from-teal-100 to-teal-200',
      ringColor: 'ring-teal-300'
    };
    if (percentage >= 60) return { 
      icon: Sparkles, 
      label: 'Good Effort!', 
      color: 'text-emerald-600',
      bgColor: 'bg-gradient-to-br from-emerald-100 to-emerald-200',
      ringColor: 'ring-emerald-300'
    };
    return { 
      icon: Target, 
      label: 'Keep Practicing!', 
      color: 'text-orange-600',
      bgColor: 'bg-gradient-to-br from-orange-100 to-orange-200',
      ringColor: 'ring-orange-300'
    };
  }, [percentage, isPerfectScore]);

  const grade = getGrade();
  const Icon = grade.icon;

  return (
    <div className={cn('text-center animate-fade-in-up', className)} role="region" aria-label="Game results">
      {/* Confetti for perfect scores */}
      {showConfetti && <Confetti />}
      
      {/* Icon */}
      <div className="mb-6">
        <div
          className={cn(
            'inline-flex items-center justify-center w-24 h-24 rounded-3xl ring-4 shadow-warm-lg',
            grade.bgColor,
            grade.ringColor,
            isPerfectScore && 'animate-celebrate animate-celebrate-pulse'
          )}
        >
          <Icon className={cn('w-12 h-12', grade.color)} aria-hidden="true" />
        </div>
      </div>

      {/* Grade label */}
      <h2 className={cn(
        'font-display text-3xl font-bold mb-3',
        grade.color,
        isPerfectScore && 'relative overflow-hidden'
      )}>
        {grade.label}
        {isPerfectScore && (
          <span className="absolute inset-0 animate-celebrate-shine" aria-hidden="true" />
        )}
      </h2>

      {/* Title */}
      <h3 className="font-display text-xl text-warm-800 mb-1">{title}</h3>
      {subtitle && <p className="text-warm-500 mb-6">{subtitle}</p>}

      {/* Score circle */}
      <div className="relative inline-flex items-center justify-center mb-6" role="img" aria-label={`Score: ${percentage}%`}>
        <svg className="w-40 h-40 transform -rotate-90" aria-hidden="true">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="currentColor"
            strokeWidth="10"
            fill="none"
            className="text-amber-100"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="url(#scoreGradient)"
            strokeWidth="10"
            fill="none"
            strokeDasharray={`${2 * Math.PI * 70}`}
            strokeDashoffset={`${2 * Math.PI * 70 * (1 - percentage / 100)}`}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
          {/* Gradient definition */}
          <defs>
            <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={percentage >= 90 ? '#F59E0B' : percentage >= 60 ? '#14B8A6' : '#F97316'} />
              <stop offset="100%" stopColor={percentage >= 90 ? '#EA580C' : percentage >= 60 ? '#059669' : '#DC2626'} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold text-gradient-amber" aria-hidden="true">{percentage}%</span>
          <span className="sr-only">{percentage} percent</span>
        </div>
      </div>

      {/* Score details */}
      <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-50 border border-amber-200 mb-6">
        <Trophy className="h-5 w-5 text-amber-600" aria-hidden="true" />
        <span className="text-lg font-semibold text-warm-800">
          {score} out of {maxScore} points
        </span>
      </div>

      {/* Result message */}
      <p className="text-lg text-warm-600 max-w-md mx-auto leading-relaxed">
        {resultMessage}
      </p>
    </div>
  );
}
