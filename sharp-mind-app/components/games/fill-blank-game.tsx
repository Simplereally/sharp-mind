'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useGameStore } from '@/stores/game-store';
import { CheckCircle, XCircle, ArrowRight, Lightbulb } from 'lucide-react';

interface FillBlankPhrase {
  id: string;
  before: string;
  blank: string;
  after: string;
  hint: string;
  acceptableAnswers: string[];
  points: number;
}

interface FillBlankGameProps {
  gameId: string;
  title: string;
  content: { phrases: FillBlankPhrase[] };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

export function FillBlankGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: FillBlankGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isFinished, setIsFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { addScore, completeGame, startGame, score } = useGameStore();

  const currentPhrase = content.phrases[currentIndex];
  const isLastPhrase = currentIndex === content.phrases.length - 1;

  // Check if answer is correct (case-insensitive, trimmed)
  const isCorrect = currentPhrase?.acceptableAnswers.some(
    (answer) => answer.toLowerCase().trim() === userAnswer.toLowerCase().trim()
  );

  // Start game on mount
  useEffect(() => {
    startGame(gameId);
  }, [gameId, startGame]);

  const handleSubmit = useCallback(() => {
    if (isSubmitted || !userAnswer.trim()) return;

    setIsSubmitted(true);
    setAnswers((prev) => [...prev, isCorrect]);

    if (isCorrect) {
      addScore(currentPhrase.points);
    }
  }, [isSubmitted, userAnswer, isCorrect, currentPhrase, addScore]);

  const handleNext = useCallback(() => {
    if (isLastPhrase) {
      setIsFinished(true);
      completeGame(gameId);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer('');
      setIsSubmitted(false);
      setShowHint(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isLastPhrase, gameId, completeGame]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isSubmitted) {
      handleSubmit();
    }
  };

  const handleTimeUp = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const percentage = Math.round((score / maxScore) * 100);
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
            {score} out of {maxScore} points
          </p>
        </div>
        <p className="text-lg text-warm-700 mb-6">{resultMessage}</p>
        <div className="text-sm text-warm-500">
          {answers.filter(Boolean).length} of {content.phrases.length} correct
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
      progress={(currentIndex + 1) / content.phrases.length}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex justify-between text-sm text-warm-500">
          <span>
            Phrase {currentIndex + 1} of {content.phrases.length}
          </span>
          <span>{score} points</span>
        </div>

        {/* Phrase with blank */}
        <div className="text-2xl text-warm-900 leading-relaxed">
          <span>{currentPhrase.before}</span>
          {!isSubmitted ? (
            <span className="inline-block min-w-32 mx-1 border-b-4 border-dashed border-amber-400">
              &nbsp;
            </span>
          ) : (
            <span
              className={cn(
                'inline-block px-2 py-1 rounded font-semibold mx-1',
                isCorrect
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-rose-100 text-rose-700 line-through'
              )}
            >
              {isCorrect ? userAnswer : currentPhrase.blank}
            </span>
          )}
          <span>{currentPhrase.after}</span>
        </div>

        {/* Input area */}
        {!isSubmitted ? (
          <div className="space-y-4">
            <div className="flex gap-3">
              <Input
                ref={inputRef}
                type="text"
                placeholder="Type your answer..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 text-xl"
                autoFocus
              />
              <Button onClick={handleSubmit} size="lg" disabled={!userAnswer.trim()}>
                Submit
              </Button>
            </div>

            {/* Hint button */}
            {!showHint && (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="flex items-center gap-2 text-warm-500 hover:text-amber-600 transition-colors"
              >
                <Lightbulb className="h-5 w-5" />
                <span>Need a hint?</span>
              </button>
            )}

            {showHint && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 animate-fade-in-up">
                <p className="text-amber-800 flex items-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  <span>{currentPhrase.hint}</span>
                </p>
              </div>
            )}
          </div>
        ) : (
          <div
            className={cn(
              'p-4 rounded-xl animate-fade-in-up',
              isCorrect ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'
            )}
          >
            <p className="font-semibold mb-2 flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-700">Perfect!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-700">
                    The answer was: <strong>{currentPhrase.blank}</strong>
                  </span>
                </>
              )}
            </p>
            <p className="text-sm text-warm-600 mb-4">{currentPhrase.hint}</p>
            <Button onClick={handleNext} size="lg">
              {isLastPhrase ? 'See Results' : 'Next Phrase'}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    </GameWrapper>
  );
}
