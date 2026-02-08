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
