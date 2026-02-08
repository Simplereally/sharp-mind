'use client';

import { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { Button } from '@/components/ui/button';
import { useGameStore } from '@/stores/game-store';
import { CheckCircle, XCircle, ArrowRight } from 'lucide-react';

interface TriviaQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  points: number;
}

interface TriviaGameProps {
  gameId: string;
  title: string;
  content: { questions: TriviaQuestion[] };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

export function TriviaGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: TriviaGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const { addScore, completeGame, startGame, score } = useGameStore();

  const currentQuestion = content.questions[currentIndex];
  const isLastQuestion = currentIndex === content.questions.length - 1;
  const isCorrect = selectedAnswer === currentQuestion?.correctIndex;

  // Start game on mount
  useEffect(() => {
    startGame(gameId);
  }, [gameId, startGame]);

  const handleAnswer = useCallback(
    (index: number) => {
      if (selectedAnswer !== null) return;

      setSelectedAnswer(index);
      setShowExplanation(true);

      const correct = index === currentQuestion.correctIndex;
      setAnswers((prev) => [...prev, correct]);

      if (correct) {
        addScore(currentQuestion.points);
      }
    },
    [selectedAnswer, currentQuestion, addScore]
  );

  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      setIsFinished(true);
      completeGame(gameId);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  }, [isLastQuestion, gameId, completeGame]);

  const handleTimeUp = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const getOptionClass = (index: number) => {
    if (selectedAnswer === null) {
      return 'bg-white border-2 border-amber-200 hover:border-amber-400 hover:bg-amber-50';
    }
    if (index === currentQuestion.correctIndex) {
      return 'game-option--correct border-2 border-emerald-500';
    }
    if (index === selectedAnswer) {
      return 'game-option--incorrect border-2 border-rose-500';
    }
    return 'bg-warm-100 border-2 border-warm-200 opacity-50';
  };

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
          {answers.filter(Boolean).length} of {content.questions.length} correct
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
      progress={(currentIndex + 1) / content.questions.length}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex justify-between text-sm text-warm-500">
          <span>
            Question {currentIndex + 1} of {content.questions.length}
          </span>
          <span>{score} points</span>
        </div>

        {/* Question */}
        <h3 className="text-2xl font-semibold text-warm-900">
          {currentQuestion.question}
        </h3>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button
              type="button"
              key={`${currentQuestion.id}-option-${index}`}
              onClick={() => handleAnswer(index)}
              disabled={selectedAnswer !== null}
              className={cn(
                'game-option w-full text-left flex items-center',
                getOptionClass(index)
              )}
            >
              <span className="font-semibold mr-3 text-amber-600">
                {String.fromCharCode(65 + index)}.
              </span>
              <span className="flex-1">{option}</span>
              {selectedAnswer !== null && index === currentQuestion.correctIndex && (
                <CheckCircle className="h-6 w-6 text-emerald-500 ml-2" />
              )}
              {selectedAnswer === index && index !== currentQuestion.correctIndex && (
                <XCircle className="h-6 w-6 text-rose-500 ml-2" />
              )}
            </button>
          ))}
        </div>

        {/* Explanation */}
        {showExplanation && (
          <div
            className={cn(
              'p-4 rounded-xl animate-fade-in-up',
              isCorrect ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'
            )}
          >
            <p className="font-semibold mb-1 flex items-center gap-2">
              {isCorrect ? (
                <>
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                  <span className="text-emerald-700">Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-rose-600" />
                  <span className="text-rose-700">Not quite!</span>
                </>
              )}
            </p>
            <p className="text-warm-700">{currentQuestion.explanation}</p>
            <Button onClick={handleNext} className="mt-4" size="lg">
              {isLastQuestion ? 'See Results' : 'Next Question'}
              <ArrowRight className="h-5 w-5" />
            </Button>
          </div>
        )}
      </div>
    </GameWrapper>
  );
}
