'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { Button } from '@/components/ui/button';
import { useGameStore } from '@/stores/game-store';
import { shuffleArray } from '@/lib/utils';
import { CheckCircle, XCircle, GripVertical, ArrowRight } from 'lucide-react';

interface SequenceItem {
  id: string;
  text: string;
  year: number;
  imageUrl?: string;
}

interface SequenceGameProps {
  gameId: string;
  title: string;
  content: { items: SequenceItem[]; instruction: string };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

export function SequenceGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: SequenceGameProps) {
  const correctOrder = useMemo(
    () => [...content.items].sort((a, b) => a.year - b.year),
    [content.items]
  );

  const [userOrder, setUserOrder] = useState<SequenceItem[]>(() =>
    shuffleArray([...content.items])
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isFinished, setIsFinished] = useState(false);

  const { addScore, completeGame, startGame, score } = useGameStore();

  // Start game on mount
  useEffect(() => {
    startGame(gameId);
  }, [gameId, startGame]);

  // Calculate how many are in correct position
  const correctCount = useMemo(() => {
    return userOrder.filter((item, index) => item.id === correctOrder[index].id).length;
  }, [userOrder, correctOrder]);

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newOrder = [...userOrder];
    const draggedItem = newOrder[draggedIndex];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(index, 0, draggedItem);
    setUserOrder(newOrder);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Touch-friendly reordering
  const moveItem = useCallback((fromIndex: number, direction: 'up' | 'down') => {
    const toIndex = direction === 'up' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= userOrder.length) return;

    const newOrder = [...userOrder];
    [newOrder[fromIndex], newOrder[toIndex]] = [newOrder[toIndex], newOrder[fromIndex]];
    setUserOrder(newOrder);
  }, [userOrder]);

  const handleSubmit = useCallback(() => {
    if (isSubmitted) return;

    setIsSubmitted(true);
    const pointsPerItem = Math.floor(maxScore / content.items.length);
    const earnedPoints = correctCount * pointsPerItem;
    addScore(earnedPoints);

    if (correctCount === content.items.length) {
      // Perfect score
      setIsFinished(true);
      completeGame(gameId);
    }
  }, [isSubmitted, correctCount, maxScore, content.items.length, addScore, completeGame, gameId]);

  const handleContinue = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const handleTimeUp = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const percentage = Math.round((correctCount / content.items.length) * 100);
  const resultMessage =
    percentage >= 90
      ? resultMessages.excellent
      : percentage >= 60
        ? resultMessages.good
        : resultMessages.needsWork;

  if (isFinished) {
    return (
      <div className="bg-white rounded-2xl shadow-lg border border-mind-200 p-8 text-center">
        <div className="mb-6">
          {percentage >= 90 ? (
            <div className="text-6xl mb-4">🏆</div>
          ) : percentage >= 60 ? (
            <div className="text-6xl mb-4">⭐</div>
          ) : (
            <div className="text-6xl mb-4">💪</div>
          )}
          <h2 className="font-display text-3xl font-bold text-mind-900 mb-2">
            {percentage}%
          </h2>
          <p className="text-xl text-mind-600">
            {correctCount} of {content.items.length} in correct order
          </p>
        </div>
        <p className="text-lg text-mind-700 mb-6">{resultMessage}</p>

        {/* Show correct order */}
        <div className="text-left mt-6 space-y-2">
          <h4 className="font-semibold text-mind-700 mb-3">Correct Timeline:</h4>
          {correctOrder.map((item, index) => (
            <div
              key={item.id}
              className="flex items-center gap-3 bg-mind-50 rounded-lg p-3"
            >
              <span className="font-bold text-mind-600">{item.year}</span>
              <span className="text-mind-900">{item.text}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <GameWrapper
      gameId={gameId}
      title={title}
      timeLimit={timeLimit}
      maxScore={maxScore}
      currentScore={score}
      progress={isSubmitted ? 1 : 0.5}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-6">
        {/* Instruction */}
        <p className="text-lg text-mind-700 text-center">{content.instruction}</p>

        {/* Sortable list */}
        <div className="space-y-2">
          {userOrder.map((item, index) => {
            const isCorrectPosition =
              isSubmitted && item.id === correctOrder[index].id;
            const isWrongPosition =
              isSubmitted && item.id !== correctOrder[index].id;

            return (
              <div
                key={item.id}
                role="listitem"
                draggable={!isSubmitted}
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={cn(
                  'flex items-center gap-3 p-4 rounded-xl border-2 transition-all',
                  !isSubmitted &&
                    'bg-white border-mind-200 hover:border-mind-400 cursor-grab active:cursor-grabbing',
                  isCorrectPosition && 'bg-green-50 border-correct',
                  isWrongPosition && 'bg-red-50 border-incorrect',
                  draggedIndex === index && 'opacity-50'
                )}
              >
                {!isSubmitted && (
                  <GripVertical className="h-5 w-5 text-mind-400 flex-shrink-0" />
                )}
                
                {isSubmitted && (
                  <span className="flex-shrink-0">
                    {isCorrectPosition ? (
                      <CheckCircle className="h-6 w-6 text-correct" />
                    ) : (
                      <XCircle className="h-6 w-6 text-incorrect" />
                    )}
                  </span>
                )}

                <span className="flex-1 text-mind-900 font-medium">{item.text}</span>

                {isSubmitted && (
                  <span className="text-sm font-bold text-mind-600">
                    {item.year}
                  </span>
                )}

                {/* Touch controls */}
                {!isSubmitted && (
                  <div className="flex flex-col gap-1 md:hidden">
                    <button
                      type="button"
                      onClick={() => moveItem(index, 'up')}
                      disabled={index === 0}
                      className="p-1 text-mind-400 disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(index, 'down')}
                      disabled={index === userOrder.length - 1}
                      className="p-1 text-mind-400 disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit button */}
        {!isSubmitted ? (
          <Button onClick={handleSubmit} size="lg" className="w-full">
            Check My Order
          </Button>
        ) : (
          <Button onClick={handleContinue} size="lg" className="w-full">
            Continue
            <ArrowRight className="h-5 w-5" />
          </Button>
        )}
      </div>
    </GameWrapper>
  );
}
