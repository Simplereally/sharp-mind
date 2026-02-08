interface WordPlacement {
  word: string;
  hint: string;
  startRow: number;
  startCol: number;
  direction: 'horizontal' | 'vertical' | 'diagonal';
}

interface WordSearchGrid {
  grid: string[][];
  placements: WordPlacement[];
}

export function buildWordSearchGrid(
  words: Array<{ word: string; hint: string }>,
  gridSize: number = 12
): WordSearchGrid {
  const grid: string[][] = Array(gridSize)
    .fill(null)
    .map(() => Array(gridSize).fill(''));

  const placements: WordPlacement[] = [];
  const directions: Array<'horizontal' | 'vertical' | 'diagonal'> = [
    'horizontal',
    'vertical',
    'diagonal',
  ];

  // Sort words by length (place longest first)
  const sortedWords = [...words].sort((a, b) => b.word.length - a.word.length);

  for (const { word, hint } of sortedWords) {
    const upperWord = word.toUpperCase().replace(/[^A-Z]/g, '');
    let placed = false;
    let attempts = 0;

    while (!placed && attempts < 100) {
      const direction = directions[Math.floor(Math.random() * directions.length)];
      const { maxRow, maxCol } = getMaxStart(upperWord.length, gridSize, direction);

      if (maxRow <= 0 || maxCol <= 0) {
        attempts++;
        continue;
      }

      const startRow = Math.floor(Math.random() * maxRow);
      const startCol = Math.floor(Math.random() * maxCol);

      if (canPlaceWord(grid, upperWord, startRow, startCol, direction)) {
        placeWord(grid, upperWord, startRow, startCol, direction);
        placements.push({
          word: upperWord,
          hint,
          startRow,
          startCol,
          direction,
        });
        placed = true;
      }

      attempts++;
    }

    if (!placed) {
      console.warn(`Could not place word: ${word}`);
    }
  }

  // Fill empty cells with random letters
  for (let row = 0; row < gridSize; row++) {
    for (let col = 0; col < gridSize; col++) {
      if (grid[row][col] === '') {
        grid[row][col] = String.fromCharCode(65 + Math.floor(Math.random() * 26));
      }
    }
  }

  return { grid, placements };
}

function getMaxStart(
  wordLength: number,
  gridSize: number,
  direction: string
): { maxRow: number; maxCol: number } {
  switch (direction) {
    case 'horizontal':
      return { maxRow: gridSize, maxCol: gridSize - wordLength + 1 };
    case 'vertical':
      return { maxRow: gridSize - wordLength + 1, maxCol: gridSize };
    case 'diagonal':
      return {
        maxRow: gridSize - wordLength + 1,
        maxCol: gridSize - wordLength + 1,
      };
    default:
      return { maxRow: gridSize, maxCol: gridSize };
  }
}

function canPlaceWord(
  grid: string[][],
  word: string,
  startRow: number,
  startCol: number,
  direction: string
): boolean {
  const deltas = getDeltas(direction);

  for (let i = 0; i < word.length; i++) {
    const row = startRow + i * deltas.row;
    const col = startCol + i * deltas.col;
    const cell = grid[row]?.[col];

    if (cell === undefined) return false;
    if (cell !== '' && cell !== word[i]) return false;
  }

  return true;
}

function placeWord(
  grid: string[][],
  word: string,
  startRow: number,
  startCol: number,
  direction: string
): void {
  const deltas = getDeltas(direction);

  for (let i = 0; i < word.length; i++) {
    const row = startRow + i * deltas.row;
    const col = startCol + i * deltas.col;
    grid[row][col] = word[i];
  }
}

function getDeltas(direction: string): { row: number; col: number } {
  switch (direction) {
    case 'horizontal':
      return { row: 0, col: 1 };
    case 'vertical':
      return { row: 1, col: 0 };
    case 'diagonal':
      return { row: 1, col: 1 };
    default:
      return { row: 0, col: 1 };
  }
}
