'use client';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { Badge } from '@/components/ui/badge';
import { useGameStore } from '@/stores/game-store';
import { CheckCircle, Lightbulb } from 'lucide-react';

interface WordSearchWord {
  word: string;
  hint: string;
  startRow: number;
  startCol: number;
  direction: 'horizontal' | 'vertical' | 'diagonal';
}

interface WordSearchGameProps {
  gameId: string;
  title: string;
  content: { grid: string[][]; words: WordSearchWord[]; theme: string };
  timeLimit: number | null;
  maxScore: number;
  resultMessages: { excellent: string; good: string; needsWork: string };
}

interface CellPosition {
  row: number;
  col: number;
}

export function WordSearchGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
  resultMessages,
}: WordSearchGameProps) {
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [selectedCells, setSelectedCells] = useState<CellPosition[]>([]);
  const [isSelecting, setIsSelecting] = useState(false);
  const [showHints, setShowHints] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const { addScore, completeGame, startGame, score } = useGameStore();

  // Start game on mount
  useEffect(() => {
    startGame(gameId);
  }, [gameId, startGame]);

  const pointsPerWord = Math.floor(maxScore / content.words.length);

  // Get all cells that belong to found words
  const foundCells = useMemo(() => {
    const cells = new Set<string>();
    foundWords.forEach((foundWord) => {
      const wordData = content.words.find((w) => w.word === foundWord);
      if (!wordData) return;

      const deltas = {
        horizontal: { row: 0, col: 1 },
        vertical: { row: 1, col: 0 },
        diagonal: { row: 1, col: 1 },
      };
      const delta = deltas[wordData.direction];

      for (let i = 0; i < wordData.word.length; i++) {
        const row = wordData.startRow + i * delta.row;
        const col = wordData.startCol + i * delta.col;
        cells.add(`${row}-${col}`);
      }
    });
    return cells;
  }, [foundWords, content.words]);

  const checkSelection = useCallback(() => {
    if (selectedCells.length < 2) return null;

    // Get the word from selected cells
    const selectedWord = selectedCells
      .map(({ row, col }) => content.grid[row]?.[col] || '')
      .join('');

    // Check both directions (forward and backward)
    const reversedWord = selectedWord.split('').reverse().join('');

    for (const wordData of content.words) {
      if (foundWords.includes(wordData.word)) continue;

      if (
        wordData.word.toUpperCase() === selectedWord.toUpperCase() ||
        wordData.word.toUpperCase() === reversedWord.toUpperCase()
      ) {
        return wordData.word;
      }
    }

    return null;
  }, [selectedCells, content.grid, content.words, foundWords]);

  const handleCellMouseDown = useCallback(
    (row: number, col: number) => {
      if (isFinished) return;
      setIsSelecting(true);
      setSelectedCells([{ row, col }]);
    },
    [isFinished]
  );

  const handleCellMouseEnter = useCallback(
    (row: number, col: number) => {
      if (!isSelecting || isFinished) return;

      // Only allow straight lines
      if (selectedCells.length === 0) return;

      const first = selectedCells[0];
      const rowDiff = row - first.row;
      const colDiff = col - first.col;

      // Check if it's a valid line (horizontal, vertical, or diagonal)
      const isHorizontal = rowDiff === 0;
      const isVertical = colDiff === 0;
      const isDiagonal = Math.abs(rowDiff) === Math.abs(colDiff);

      if (!isHorizontal && !isVertical && !isDiagonal) return;

      // Build the line of cells
      const newCells: CellPosition[] = [];
      const steps = Math.max(Math.abs(rowDiff), Math.abs(colDiff));
      const rowStep = steps === 0 ? 0 : rowDiff / steps;
      const colStep = steps === 0 ? 0 : colDiff / steps;

      for (let i = 0; i <= steps; i++) {
        newCells.push({
          row: first.row + Math.round(i * rowStep),
          col: first.col + Math.round(i * colStep),
        });
      }

      setSelectedCells(newCells);
    },
    [isSelecting, isFinished, selectedCells]
  );

  const handleMouseUp = useCallback(() => {
    if (!isSelecting) return;
    setIsSelecting(false);

    const foundWord = checkSelection();
    if (foundWord) {
      setFoundWords((prev) => [...prev, foundWord]);
      addScore(pointsPerWord);

      // Check if all words found
      if (foundWords.length + 1 === content.words.length) {
        setIsFinished(true);
        completeGame(gameId);
      }
    }

    setSelectedCells([]);
  }, [
    isSelecting,
    checkSelection,
    foundWords.length,
    content.words.length,
    pointsPerWord,
    addScore,
    completeGame,
    gameId,
  ]);

  const handleTimeUp = useCallback(() => {
    setIsFinished(true);
    completeGame(gameId);
  }, [gameId, completeGame]);

  const isCellSelected = (row: number, col: number) => {
    return selectedCells.some((cell) => cell.row === row && cell.col === col);
  };

  const isCellFound = (row: number, col: number) => {
    return foundCells.has(`${row}-${col}`);
  };

  const percentage = Math.round((foundWords.length / content.words.length) * 100);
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
            {foundWords.length} of {content.words.length} words found
          </p>
        </div>
        <p className="text-lg text-warm-700">{resultMessage}</p>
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
      progress={foundWords.length / content.words.length}
      onTimeUp={handleTimeUp}
    >
      <div className="space-y-4">
        {/* Theme badge */}
        <div className="flex justify-between items-center">
          <Badge variant="default">{content.theme}</Badge>
          <span className="text-sm text-warm-500">
            {foundWords.length}/{content.words.length} words
          </span>
        </div>

        {/* Grid */}
        <div
          role="grid"
          className="grid gap-1 select-none touch-none"
          style={{
            gridTemplateColumns: `repeat(${content.grid[0]?.length || 10}, minmax(0, 1fr))`,
          }}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchEnd={handleMouseUp}
        >
          {content.grid.map((row, rowIndex) =>
            row.map((letter, colIndex) => (
              <button
                type="button"
                key={`cell-${rowIndex}-${colIndex}`}
                onMouseDown={() => handleCellMouseDown(rowIndex, colIndex)}
                onMouseEnter={() => handleCellMouseEnter(rowIndex, colIndex)}
                onTouchStart={() => handleCellMouseDown(rowIndex, colIndex)}
                className={cn(
                  'aspect-square flex items-center justify-center text-lg md:text-xl font-bold rounded transition-colors',
                  isCellFound(rowIndex, colIndex)
                    ? 'bg-emerald-500 text-white'
                    : isCellSelected(rowIndex, colIndex)
                      ? 'bg-amber-500 text-white'
                      : 'bg-amber-100 text-warm-900 hover:bg-amber-200',
                  'min-h-[32px] md:min-h-[40px]'
                )}
              >
                {letter}
              </button>
            ))
          )}
        </div>

        {/* Word list */}
        <div className="flex flex-wrap gap-2">
          {content.words.map((wordData) => (
            <Badge
              key={wordData.word}
              variant={foundWords.includes(wordData.word) ? 'success' : 'default'}
              className={cn(
                'text-sm',
                foundWords.includes(wordData.word) && 'line-through'
              )}
            >
              {foundWords.includes(wordData.word) && (
                <CheckCircle className="h-3 w-3 mr-1" />
              )}
              {wordData.word}
            </Badge>
          ))}
        </div>

        {/* Hints toggle */}
        <div>
          {!showHints ? (
            <button
              type="button"
              onClick={() => setShowHints(true)}
              className="flex items-center gap-2 text-warm-500 hover:text-amber-600 transition-colors"
            >
              <Lightbulb className="h-5 w-5" />
              <span>Show hints</span>
            </button>
          ) : (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 animate-fade-in-up">
              <h4 className="font-semibold text-amber-800 mb-2 flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                Hints
              </h4>
              <ul className="text-sm text-amber-700 space-y-1">
                {content.words
                  .filter((w) => !foundWords.includes(w.word))
                  .map((wordData) => (
                    <li key={wordData.word}>
                      <strong>{wordData.word}:</strong> {wordData.hint}
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </GameWrapper>
  );
}
