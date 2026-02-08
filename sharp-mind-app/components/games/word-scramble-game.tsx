'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useGameStore } from '@/stores/game-store';
import { CheckCircle, XCircle, ArrowRight, Shuffle, Lightbulb } from 'lucide-react';

interface ScrambleWord {
  id: string;
  scrambled: string;
  answer: string;
  hint: string;
  category: string;
  points: number;
}

interface WordScrambleGameProps {
  gameId: string;
  title: string;
  content: { words: ScrambleWord[] };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

export function WordScrambleGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: WordScrambleGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedLetters, setSelectedLetters] = useState<number[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const { addScore, completeGame, startGame, score } = useGameStore();

  const currentWord = content.words[currentIndex];
  const isLastWord = currentIndex === content.words.length - 1;

  // Create array of scrambled letters
  const scrambledLetters = useMemo(
    () => currentWord?.scrambled.toUpperCase().split('') || [],
    [currentWord]
  );

  // Build current guess from selected letters
  const currentGuess = selectedLetters.map((i) => scrambledLetters[i]).join('');
  const isCorrect = currentGuess.toLowerCase() === currentWord?.answer.toLowerCase();
  const isComplete = selectedLetters.length === scrambledLetters.length;

  // Start game on mount
  useEffect(() => {
    startGame(gameId);
  }, [gameId, startGame]);

  const handleLetterClick = useCallback(
    (index: number) => {
      if (isSubmitted) return;
      if (selectedLetters.includes(index)) {
        // Remove this letter and all after it
        const letterIndex = selectedLetters.indexOf(index);
        setSelectedLetters((prev) => prev.slice(0, letterIndex));
      } else {
        setSelectedLetters((prev) => [...prev, index]);
      }
    },
    [isSubmitted, selectedLetters]
  );

  const handleSubmit = useCallback(() => {
    if (isSubmitted || !isComplete) return;

    setIsSubmitted(true);
    setAnswers((prev) => [...prev, isCorrect]);

    if (isCorrect) {
      addScore(currentWord.points);
    }
  }, [isSubmitted, isComplete, isCorrect, currentWord, addScore]);

  const handleClear = useCallback(() => {
    if (isSubmitted) return;
    setSelectedLetters([]);
  }, [isSubmitted]);

  const handleNext = useCallback(() => {
    if (isLastWord) {
      setIsFinished(true);
      completeGame(gameId);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedLetters([]);
      setIsSubmitted(false);
      setShowHint(false);
    }
  }, [isLastWord, gameId, completeGame]);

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
          {answers.filter(Boolean).length} of {content.words.length} correct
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
      progress={(currentIndex + 1) / content.words.length}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-6">
        {/* Progress and category */}
        <div className="flex justify-between items-center">
          <span className="text-sm text-warm-500">
            Word {currentIndex + 1} of {content.words.length}
          </span>
          <Badge variant="default">{currentWord.category}</Badge>
        </div>

        {/* Current guess display */}
        <div className="bg-amber-50/50 rounded-xl p-4 min-h-16 flex items-center justify-center border border-amber-200/50">
          <div className="flex gap-2">
            {selectedLetters.length > 0 ? (
              selectedLetters.map((letterIndex, i) => (
                <span
                  key={`${currentWord.id}-guess-${letterIndex}-${i}`}
                  className="w-12 h-12 flex items-center justify-center bg-white border-2 border-amber-300 rounded-lg text-2xl font-bold text-warm-900 shadow-warm-sm"
                >
                  {scrambledLetters[letterIndex]}
                </span>
              ))
            ) : (
              <span className="text-warm-400 text-lg">Tap letters to unscramble</span>
            )}
          </div>
        </div>

        {/* Scrambled letters */}
        <div className="flex flex-wrap justify-center gap-2">
          {scrambledLetters.map((letter, index) => {
            const isSelected = selectedLetters.includes(index);
            return (
              <button
                type="button"
                key={`${currentWord.id}-letter-${index}`}
                onClick={() => handleLetterClick(index)}
                disabled={isSubmitted}
                className={cn(
                  'w-14 h-14 flex items-center justify-center rounded-xl text-2xl font-bold transition-all',
                  isSelected
                    ? 'bg-amber-500 text-white scale-90 shadow-warm'
                    : 'bg-white border-2 border-amber-200 text-warm-900 hover:border-amber-400 hover:bg-amber-50',
                  isSubmitted && 'opacity-50'
                )}
              >
                {letter}
              </button>
            );
          })}
        </div>

        {/* Action buttons */}
        {!isSubmitted ? (
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={handleClear} disabled={selectedLetters.length === 0}>
              <Shuffle className="h-5 w-5" />
              Clear
            </Button>
            <Button onClick={handleSubmit} disabled={!isComplete}>
              Submit Answer
            </Button>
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
                  <span className="text-emerald-700">Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-700">
                    The answer was: <strong>{currentWord.answer.toUpperCase()}</strong>
                  </span>
                </>
              )}
            </p>
            <Button onClick={handleNext} size="lg">
              {isLastWord ? 'See Results' : 'Next Word'}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        )}

        {/* Hint */}
        {!isSubmitted && (
          <>
            {!showHint ? (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="flex items-center gap-2 text-warm-500 hover:text-amber-600 transition-colors mx-auto"
              >
                <Lightbulb className="h-5 w-5" />
                <span>Need a hint?</span>
              </button>
            ) : (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-center animate-fade-in-up">
                <p className="text-amber-800 flex items-center justify-center gap-2">
                  <Lightbulb className="h-5 w-5" />
                  <span>{currentWord.hint}</span>
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </GameWrapper>
  );
}
