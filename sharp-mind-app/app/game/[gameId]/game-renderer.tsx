'use client';

import type { Game } from '@prisma/client';
import {
  TriviaGame,
  FillBlankGame,
  WordScrambleGame,
  MemoryMatchGame,
  SequenceGame,
  WordSearchGame,
} from '@/components/games';

interface GameRendererProps {
  game: Game;
}

export function GameRenderer({ game }: GameRendererProps) {
  const commonProps = {
    gameId: game.id,
    title: game.title,
    timeLimit: game.timeLimit,
    maxScore: game.maxScore,
    resultMessages: game.resultMessages as {
      excellent: string;
      good: string;
      needsWork: string;
    },
  };

  switch (game.type) {
    case 'TRIVIA':
      return (
        <TriviaGame
          {...commonProps}
          content={game.content as { questions: Array<{ id: string; question: string; options: string[]; correctIndex: number; explanation: string; points: number }> }}
        />
      );

    case 'FILL_BLANK':
      return (
        <FillBlankGame
          {...commonProps}
          content={game.content as { phrases: Array<{ id: string; before: string; blank: string; after: string; hint: string; acceptableAnswers: string[]; points: number }> }}
        />
      );

    case 'WORD_SCRAMBLE':
      return (
        <WordScrambleGame
          {...commonProps}
          content={game.content as { words: Array<{ id: string; scrambled: string; answer: string; hint: string; category: string; points: number }> }}
        />
      );

    case 'MEMORY_MATCH':
      return (
        <MemoryMatchGame
          {...commonProps}
          content={game.content as { pairs: Array<{ id: string; type: 'text' | 'image'; itemA: string; itemB: string; category: string }>; gridSize: { rows: number; cols: number } }}
        />
      );

    case 'SEQUENCE':
      return (
        <SequenceGame
          {...commonProps}
          content={game.content as { items: Array<{ id: string; text: string; year: number; imageUrl?: string }>; instruction: string }}
        />
      );

    case 'WORD_SEARCH':
      return (
        <WordSearchGame
          {...commonProps}
          content={game.content as { grid: string[][]; words: Array<{ word: string; hint: string; startRow: number; startCol: number; direction: 'horizontal' | 'vertical' | 'diagonal' }>; theme: string }}
        />
      );

    default:
      return (
        <div className="text-center py-12">
          <p className="text-warm-600">This game type is not yet supported.</p>
        </div>
      );
  }
}
