import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatShortDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getDateSlug(date: Date = new Date()): string {
  return date.toISOString().split('T')[0];
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function calculatePercentage(score: number, maxScore: number): number {
  if (maxScore === 0) return 0;
  return Math.round((score / maxScore) * 100);
}

export function getResultMessage(
  percentage: number,
  messages: { excellent: string; good: string; needsWork: string }
): string {
  if (percentage >= 90) return messages.excellent;
  if (percentage >= 60) return messages.good;
  return messages.needsWork;
}

export function getResultEmoji(percentage: number): string {
  if (percentage >= 90) return '🏆';
  if (percentage >= 80) return '🌟';
  if (percentage >= 60) return '👍';
  if (percentage >= 40) return '💪';
  return '🎯';
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function formatDecade(decade: string): string {
  const map: Record<string, string> = {
    FIFTIES: '1950s',
    SIXTIES: '1960s',
    SEVENTIES: '1970s',
    EIGHTIES: '1980s',
    NINETIES: '1990s',
    MIXED: 'Multi-Decade',
  };
  return map[decade] || decade;
}

export function getGameTypeLabel(type: string): string {
  const map: Record<string, string> = {
    TRIVIA: 'Trivia',
    WORD_SCRAMBLE: 'Word Scramble',
    MEMORY_MATCH: 'Memory Match',
    SEQUENCE: 'Timeline',
    WORD_SEARCH: 'Word Search',
    FILL_BLANK: 'Fill in the Blank',
    SPOT_DIFFERENCE: 'Spot the Difference',
  };
  return map[type] || type;
}

export function getGameTypeIcon(type: string): string {
  const map: Record<string, string> = {
    TRIVIA: '❓',
    WORD_SCRAMBLE: '🔤',
    MEMORY_MATCH: '🎴',
    SEQUENCE: '📅',
    WORD_SEARCH: '🔍',
    FILL_BLANK: '✏️',
    SPOT_DIFFERENCE: '👀',
  };
  return map[type] || '🎮';
}

// Decade color mappings for badges
export const DECADE_COLORS = {
  FIFTIES: { 
    bg: 'bg-pink-100', 
    text: 'text-pink-700', 
    border: 'border-pink-200',
    variant: 'fifties' as const
  },
  SIXTIES: { 
    bg: 'bg-violet-100', 
    text: 'text-violet-700', 
    border: 'border-violet-200',
    variant: 'sixties' as const
  },
  SEVENTIES: { 
    bg: 'bg-orange-100', 
    text: 'text-orange-700', 
    border: 'border-orange-200',
    variant: 'seventies' as const
  },
  EIGHTIES: { 
    bg: 'bg-cyan-100', 
    text: 'text-cyan-700', 
    border: 'border-cyan-200',
    variant: 'eighties' as const
  },
  NINETIES: { 
    bg: 'bg-lime-100', 
    text: 'text-lime-700', 
    border: 'border-lime-200',
    variant: 'nineties' as const
  },
  MIXED: { 
    bg: 'bg-amber-100', 
    text: 'text-amber-700', 
    border: 'border-amber-200',
    variant: 'mixed' as const
  },
} as const;

export function getDecadeColors(decade: string) {
  return DECADE_COLORS[decade as keyof typeof DECADE_COLORS] || DECADE_COLORS.MIXED;
}

// Game type icon backgrounds
export const GAME_TYPE_STYLES = {
  TRIVIA: {
    iconClass: 'game-icon-trivia',
    icon: '❓',
  },
  WORD_SCRAMBLE: {
    iconClass: 'game-icon-word',
    icon: '🔤',
  },
  MEMORY_MATCH: {
    iconClass: 'game-icon-memory',
    icon: '🎴',
  },
  SEQUENCE: {
    iconClass: 'game-icon-sequence',
    icon: '📅',
  },
  WORD_SEARCH: {
    iconClass: 'game-icon-search',
    icon: '🔍',
  },
  FILL_BLANK: {
    iconClass: 'game-icon-fill',
    icon: '✏️',
  },
  SPOT_DIFFERENCE: {
    iconClass: 'game-icon-trivia',
    icon: '👀',
  },
} as const;

export function getGameTypeStyles(type: string) {
  return GAME_TYPE_STYLES[type as keyof typeof GAME_TYPE_STYLES] || {
    iconClass: 'game-icon-trivia',
    icon: '🎮',
  };
}

// Difficulty helpers
export function getDifficultyLevel(difficulty: string): number {
  const map: Record<string, number> = {
    EASY: 1,
    MEDIUM: 2,
    HARD: 3,
  };
  return map[difficulty] || 2;
}

export function getDifficultyVariant(difficulty: string): 'easy' | 'medium' | 'hard' {
  const map: Record<string, 'easy' | 'medium' | 'hard'> = {
    EASY: 'easy',
    MEDIUM: 'medium',
    HARD: 'hard',
  };
  return map[difficulty] || 'medium';
}
