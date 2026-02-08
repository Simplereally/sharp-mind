'use client';

import { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { useGameStore } from '@/stores/game-store';
import { shuffleArray } from '@/lib/utils';

interface MemoryPair {
  id: string;
  type: 'text' | 'image';
  itemA: string;
  itemB: string;
  category: string;
}

interface MemoryMatchGameProps {
  gameId: string;
  title: string;
  content: { pairs: MemoryPair[]; gridSize: { rows: number; cols: number } };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

interface Card {
  id: string;
  pairId: string;
  content: string;
  isA: boolean;
}

export function MemoryMatchGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: MemoryMatchGameProps) {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  const { addScore, completeGame, startGame, score } = useGameStore();

  // Initialize cards
  useEffect(() => {
    const allCards: Card[] = [];
    content.pairs.forEach((pair) => {
      allCards.push({
        id: `${pair.id}-a`,
        pairId: pair.id,
        content: pair.itemA,
        isA: true,
      });
      allCards.push({
        id: `${pair.id}-b`,
        pairId: pair.id,
        content: pair.itemB,
        isA: false,
      });
    });
    setCards(shuffleArray(allCards));
    startGame(gameId);
  }, [content.pairs, gameId, startGame]);

  const pointsPerMatch = Math.floor(maxScore / content.pairs.length);

  const handleCardClick = useCallback(
    (index: number) => {
      if (isChecking) return;
      if (flippedCards.includes(index)) return;
      if (matchedPairs.includes(cards[index]?.pairId)) return;
      if (flippedCards.length >= 2) return;

      const newFlipped = [...flippedCards, index];
      setFlippedCards(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((prev) => prev + 1);
        setIsChecking(true);

        const [firstIndex, secondIndex] = newFlipped;
        const firstCard = cards[firstIndex];
        const secondCard = cards[secondIndex];

        // Check if they match (same pairId but different items)
        const isMatch =
          firstCard.pairId === secondCard.pairId && firstCard.isA !== secondCard.isA;

        setTimeout(() => {
          if (isMatch) {
            setMatchedPairs((prev) => [...prev, firstCard.pairId]);
            addScore(pointsPerMatch);

            // Check if game is complete
            if (matchedPairs.length + 1 === content.pairs.length) {
              setIsFinished(true);
              completeGame(gameId);
            }
          }
          setFlippedCards([]);
          setIsChecking(false);
        }, 1000);
      }
    },
    [
      isChecking,
      flippedCards,
      matchedPairs,
      cards,
      content.pairs.length,
      pointsPerMatch,
      addScore,
      completeGame,
      gameId,
    ]
  );

  const handleTimeUp = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const percentage = Math.round((matchedPairs.length / content.pairs.length) * 100);
  const resultMessage =
    percentage >= 90
      ? resultMessages.excellent
      : percentage >= 60
        ? resultMessages.good
        : resultMessages.needsWork;

  if (isFinished) {
    return (
      <div className="bg-white rounded-2xl shadow-warm-lg border border-amber-200/60 p-8 text-center animate-scale-in">
        <div className="mb-6">
          {percentage >= 90 ? (
            <div className="text-6xl mb-4">🏆</div>
          ) : percentage >= 60 ? (
            <div className="text-6xl mb-4">⭐</div>
          ) : (
            <div className="text-6xl mb-4">💪</div>
          )}
          <h2 className="font-display text-3xl font-bold text-gradient-amber mb-2">
            {percentage}%
          </h2>
          <p className="text-xl text-warm-600">
            {matchedPairs.length} of {content.pairs.length} pairs matched
          </p>
        </div>
        <p className="text-lg text-warm-700 mb-4">{resultMessage}</p>
        <p className="text-sm text-warm-500">Completed in {moves} moves</p>
      </div>
    );
  }

  const { cols } = content.gridSize;

  return (
    <GameWrapper
      gameId={gameId}
      title={title}
      timeLimit={timeLimit}
      maxScore={maxScore}
      currentScore={score}
      progress={matchedPairs.length / content.pairs.length}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-4">
        {/* Stats */}
        <div className="flex justify-between text-sm text-warm-500">
          <span>
            Pairs: {matchedPairs.length}/{content.pairs.length}
          </span>
          <span>Moves: {moves}</span>
        </div>

        {/* Card grid */}
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          }}
        >
          {cards.map((card, index) => {
            const isFlipped = flippedCards.includes(index);
            const isMatched = matchedPairs.includes(card.pairId);

            return (
              <button
                type="button"
                key={card.id}
                onClick={() => handleCardClick(index)}
                disabled={isMatched}
                className={cn(
                  'aspect-square rounded-xl transition-all duration-300 text-sm md:text-base font-medium p-2 shadow-warm-sm',
                  isFlipped || isMatched
                    ? 'bg-amber-500 text-white'
                    : 'bg-amber-100 hover:bg-amber-200 border border-amber-200',
                  isMatched && 'opacity-50 bg-emerald-500',
                  'min-h-[60px]'
                )}
                style={{
                  transform: isFlipped || isMatched ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {(isFlipped || isMatched) && (
                  <span className="block" style={{ transform: 'rotateY(180deg)' }}>
                    {card.content}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </GameWrapper>
  );
}
