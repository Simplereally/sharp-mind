# ACT AS: Principal Full-Stack Software Architect (2026 Standards)

## PROJECT CODENAME: "Sharp Mind" — Autonomous Daily Brain Training Engine

---

## EXECUTIVE BRIEF

Build a production-grade **daily brain training and nostalgic trivia platform** targeting adults aged 45-70. This demographic has massive interest in cognitive health (driven by Alzheimer's/dementia awareness) combined with powerful nostalgia engagement. The magic formula: brain exercises disguised as fun trips down memory lane.

**Revenue Model:** Premium display advertising (cognitive health supplements, hearing aids, Medicare, AARP, financial services). This demo has the highest ad engagement rates and CPMs ($30-60).

**Content Formula:** `Daily Challenges + Decade-Specific Trivia + Word Games = Habitual Daily Visits`

**Core Insight:** Lumosity charges $12/month. We give it away free with ads. Combine brain training with "Only kids from the 70s will remember..." virality.

---

## CRITICAL SUCCESS FACTORS

1. **Daily Habit Formation:** New content every day at 6 AM user's local time. Email/notification system for retention.
2. **Infinite Content Matrix:** 365 days × (5 game types × 5 decades × 3 difficulty levels) = **27,375 unique daily sets**, with procedural generation capability for limitless expansion.
3. **Social Shareability:** "I scored 92% on today's 1970s Music Challenge!" — pre-built share cards.
4. **Zero Runtime AI:** All challenges pre-generated into PostgreSQL. Client-side scoring only.
5. **Engagement Loops:** Streaks, badges, leaderboards (optional login), "challenge a friend".

---

## CORE TECH STACK (STRICT 2026 STANDARDS)

| Layer | Technology | Version | Notes |
|-------|------------|---------|-------|
| Framework | Next.js | 16.1+ | App Router, `use cache`, client components for games |
| Runtime | React | 19 | Server Components + Islands for interactivity |
| Language | TypeScript | 5.7+ | Strict mode |
| Styling | Tailwind CSS | 4.0 | CSS-native `@theme`, animations |
| UI Components | ShadCN/UI | CLI 3.0 | `new-york` + custom game components |
| Database | PostgreSQL | 16+ | Neon Serverless |
| ORM | Prisma | 6.x | With Accelerate |
| State | Zustand | 5.x | Client-side game state |
| Validation | Zod | 3.x | Challenge schema validation |
| Content Gen | External Scripts | - | Claude API for trivia, algorithms for puzzles |
| Email | Resend | - | Daily challenge notifications |

---

## DATABASE ARCHITECTURE

### Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
  previewFeatures = ["driverAdapters"]
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

enum GameType {
  TRIVIA           // Multiple choice nostalgia questions
  WORD_SCRAMBLE    // Unscramble decade-themed words
  MEMORY_MATCH     // Match pairs (icons, song lyrics, etc.)
  SEQUENCE         // Put events in chronological order
  WORD_SEARCH      // Find words in grid (themed)
  FILL_BLANK       // Complete the lyric/quote/slogan
  SPOT_DIFFERENCE  // Visual puzzles (product packaging, etc.)
}

enum DecadeFocus {
  FIFTIES
  SIXTIES
  SEVENTIES
  EIGHTIES
  NINETIES
  MIXED           // Cross-decade challenges
}

enum DifficultyLevel {
  EASY            // Obvious answers, generous time
  MEDIUM          // Requires actual recall
  HARD            // Deep cuts, fast timing
}

enum ChallengeStatus {
  DRAFT
  SCHEDULED
  PUBLISHED
  ARCHIVED
}

model DailyChallenge {
  id              String            @id @default(uuid()) @db.Uuid
  
  // Scheduling
  publishDate     DateTime          @db.Date @unique
  publishTime     DateTime          @default(now()) // When it goes live
  
  // Identity
  slug            String            @unique // "2026-01-15"
  title           String            // "Wednesday's Mind Workout"
  subtitle        String            // "Featuring 1970s TV & Music"
  
  // Featured game of the day (shown prominently)
  featuredGameId  String            @db.Uuid
  featuredGame    Game              @relation("FeaturedGame", fields: [featuredGameId], references: [id])
  
  // All games for this day
  games           Game[]            @relation("DailyGames")
  
  // Engagement
  shareText       String            // Pre-written share copy
  shareImage      String?           // OG image URL
  
  // SEO
  seo             Json              // { title, description, keywords[] }
  
  // Metadata
  status          ChallengeStatus   @default(DRAFT)
  cacheTag        String
  createdAt       DateTime          @default(now())
  
  @@index([publishDate])
  @@index([status])
}

model Game {
  id              String            @id @default(uuid()) @db.Uuid
  
  // Classification
  type            GameType
  decade          DecadeFocus
  difficulty      DifficultyLevel
  
  // Identity
  title           String            // "70s TV Theme Songs"
  description     String            // Brief intro
  
  // Time limits (seconds)
  timeLimit       Int?              // null = no limit
  
  // Scoring
  maxScore        Int               // Maximum possible points
  passingScore    Int               // "Good" threshold
  excellentScore  Int               // "Excellent" threshold
  
  // Game-specific content (JSON varies by type)
  content         Json              // Structure depends on GameType
  
  // Results messaging
  resultMessages  Json              // { excellent, good, needsWork }
  
  // Relations
  dailyChallenges DailyChallenge[]  @relation("DailyGames")
  featuredIn      DailyChallenge[]  @relation("FeaturedGame")
  
  // Metadata
  createdAt       DateTime          @default(now())
  
  @@index([type])
  @@index([decade])
  @@index([difficulty])
}

// For users who create accounts (optional)
model UserProfile {
  id              String            @id @default(uuid()) @db.Uuid
  email           String            @unique
  displayName     String?
  
  // Preferences
  preferredDecade DecadeFocus?
  emailOptIn      Boolean           @default(true)
  
  // Stats
  currentStreak   Int               @default(0)
  longestStreak   Int               @default(0)
  totalGamesPlayed Int              @default(0)
  totalScore      Int               @default(0)
  
  // Achievements
  achievements    Achievement[]
  
  createdAt       DateTime          @default(now())
  lastActiveAt    DateTime          @default(now())
  
  // Game results
  results         GameResult[]
  
  @@index([email])
}

model GameResult {
  id              String            @id @default(uuid()) @db.Uuid
  
  // Can be null for anonymous plays
  userId          String?           @db.Uuid
  user            UserProfile?      @relation(fields: [userId], references: [id])
  
  // What was played
  gameId          String            @db.Uuid
  challengeDate   DateTime          @db.Date
  
  // Results
  score           Int
  maxScore        Int
  percentage      Float
  timeSpent       Int               // seconds
  
  // For leaderboards
  isPersonalBest  Boolean           @default(false)
  
  playedAt        DateTime          @default(now())
  
  @@index([userId, challengeDate])
  @@index([gameId, score])
  @@index([challengeDate, percentage])
}

model Achievement {
  id              String            @id @default(uuid()) @db.Uuid
  userId          String            @db.Uuid
  user            UserProfile       @relation(fields: [userId], references: [id])
  
  type            String            // "streak_7", "perfect_score", "decade_master_70s"
  earnedAt        DateTime          @default(now())
  
  @@unique([userId, type])
}

model AdPlacement {
  id              String            @id @default(uuid()) @db.Uuid
  position        String            // "header", "between-games", "results", "sidebar"
  html            String            @db.Text
  priority        Int               @default(0)
  isActive        Boolean           @default(true)
  
  @@index([position, isActive])
}

model GenerationLog {
  id              String            @id @default(uuid()) @db.Uuid
  challengeDate   DateTime          @db.Date
  gameType        GameType
  status          String
  tokensUsed      Int
  durationMs      Int
  errorMessage    String?
  createdAt       DateTime          @default(now())
  
  @@index([createdAt])
}
```

---

## GAME CONTENT SCHEMAS

### JSON Structures by Game Type

```typescript
// TRIVIA - Multiple choice questions
interface TriviaContent {
  questions: Array<{
    id: string;
    question: string;
    options: string[]; // Always 4 options
    correctIndex: number; // 0-3
    explanation: string; // Shown after answer
    imageUrl?: string; // Optional question image
    points: number; // Usually 10
  }>;
}

// WORD_SCRAMBLE - Unscramble words
interface WordScrambleContent {
  words: Array<{
    id: string;
    scrambled: string; // "LOIBMLE"
    answer: string; // "MOBILE"
    hint: string; // "Something you take on the road"
    category: string; // "1970s Cars"
    points: number;
  }>;
}

// MEMORY_MATCH - Match pairs
interface MemoryMatchContent {
  pairs: Array<{
    id: string;
    type: 'text' | 'image';
    itemA: string; // "The Brady Bunch"
    itemB: string; // "Here's the story..."
    category: string; // "TV Theme Songs"
  }>;
  gridSize: { rows: number; cols: number }; // e.g., 4x4
}

// SEQUENCE - Chronological ordering
interface SequenceContent {
  items: Array<{
    id: string;
    text: string; // "Man walks on the moon"
    year: number; // 1969
    imageUrl?: string;
  }>;
  instruction: string; // "Put these events in order"
}

// FILL_BLANK - Complete the phrase
interface FillBlankContent {
  phrases: Array<{
    id: string;
    before: string; // "I'd like to buy the world a "
    blank: string; // "Coke"
    after: string; // "" (or rest of phrase)
    hint: string; // "1971 Coca-Cola commercial"
    acceptableAnswers: string[]; // ["Coke", "coke", "Coca-Cola"]
    points: number;
  }>;
}

// WORD_SEARCH - Find words in grid
interface WordSearchContent {
  grid: string[][]; // 2D array of letters
  words: Array<{
    word: string;
    hint: string;
    startRow: number;
    startCol: number;
    direction: 'horizontal' | 'vertical' | 'diagonal';
  }>;
  theme: string; // "1980s Movie Stars"
}
```

---

## EXTERNAL CONTENT GENERATION SYSTEM

### Directory Structure

```
sharp-mind-generator/
├── src/
│   ├── index.ts
│   ├── generators/
│   │   ├── trivia-generator.ts
│   │   ├── word-scramble-generator.ts
│   │   ├── memory-match-generator.ts
│   │   ├── sequence-generator.ts
│   │   ├── fill-blank-generator.ts
│   │   └── word-search-generator.ts
│   ├── prompts/
│   │   ├── system-prompt.ts
│   │   ├── trivia-prompts.ts
│   │   └── decade-knowledge.ts
│   ├── algorithms/
│   │   ├── word-search-builder.ts  # Procedural grid generation
│   │   ├── scrambler.ts
│   │   └── difficulty-adjuster.ts
│   ├── data/
│   │   ├── decade-facts.json
│   │   ├── songs-by-decade.json
│   │   ├── tv-shows-by-decade.json
│   │   └── slogans-by-decade.json
│   ├── validators/
│   │   └── schemas.ts
│   └── db/
│       └── client.ts
├── scripts/
│   ├── generate-daily.ts
│   ├── backfill-month.ts
│   └── validate-content.ts
└── package.json
```

### Trivia Generator

```typescript
// src/generators/trivia-generator.ts
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { prisma } from '../db/client';
import { TRIVIA_SYSTEM_PROMPT, getDecadeContext } from '../prompts';

const anthropic = new Anthropic();

const TriviaQuestionSchema = z.object({
  question: z.string().min(20).max(200),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanation: z.string().min(20).max(300),
  points: z.number().int().default(10),
});

const TriviaContentSchema = z.object({
  questions: z.array(TriviaQuestionSchema).min(8).max(12),
});

export async function generateTriviaGame(
  decade: string,
  category: string, // "music", "tv", "movies", "news", "products"
  difficulty: string
): Promise<string> {
  const decadeContext = getDecadeContext(decade);
  
  const prompt = `
Generate ${difficulty === 'HARD' ? 10 : 8} trivia questions about ${category} from the ${decade}.

REQUIREMENTS:
1. Questions should trigger specific memories, not just test knowledge
2. Wrong answers must be plausible (same era, similar category)
3. Explanations should add nostalgic context, not just confirm the answer
4. Vary question formats: "Which...", "What year...", "Who...", "Complete this..."
5. Include at least 2 questions about specific years/dates
6. For ${difficulty} difficulty: ${getDifficultyGuidance(difficulty)}

CATEGORY FOCUS: ${category}
${decadeContext}

OUTPUT FORMAT (JSON only):
{
  "questions": [
    {
      "question": "string",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0-3,
      "explanation": "string with nostalgic context",
      "points": 10
    }
  ]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: TRIVIA_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response');
  
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found');
  
  const parsed = JSON.parse(jsonMatch[0]);
  const validated = TriviaContentSchema.parse(parsed);
  
  // Create the game
  const game = await prisma.game.create({
    data: {
      type: 'TRIVIA',
      decade: decade as any,
      difficulty: difficulty as any,
      title: `${decade} ${capitalizeFirst(category)} Challenge`,
      description: `Test your memory of ${decade} ${category}!`,
      timeLimit: difficulty === 'HARD' ? 120 : null,
      maxScore: validated.questions.length * 10,
      passingScore: Math.floor(validated.questions.length * 10 * 0.6),
      excellentScore: Math.floor(validated.questions.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Amazing! You really lived through the ${decade}!`,
        good: `Not bad! Those ${decade} memories are still there.`,
        needsWork: `Time to dust off some old photo albums from the ${decade}!`,
      },
    },
  });
  
  return game.id;
}

function getDifficultyGuidance(difficulty: string): string {
  switch (difficulty) {
    case 'EASY':
      return 'Use well-known, mainstream hits and shows. Answers should be "tip of the tongue" for anyone who lived through the era.';
    case 'MEDIUM':
      return 'Mix mainstream with some deeper cuts. Include one-hit wonders, cancelled shows that were briefly popular, regional differences.';
    case 'HARD':
      return 'Deep cuts only. B-sides, short-lived shows, specific dates, exact chart positions. Only true fans of the era will know these.';
    default:
      return '';
  }
}
```

### Fill-in-the-Blank Generator

```typescript
// src/generators/fill-blank-generator.ts
import Anthropic from '@anthropic-ai/sdk';
import { z } from 'zod';
import { prisma } from '../db/client';
import { FILL_BLANK_SYSTEM_PROMPT } from '../prompts';

const anthropic = new Anthropic();

const PhraseSchema = z.object({
  before: z.string(),
  blank: z.string().min(1).max(30),
  after: z.string(),
  hint: z.string().min(10).max(100),
  acceptableAnswers: z.array(z.string()).min(1).max(5),
  points: z.number().int().default(10),
});

const FillBlankContentSchema = z.object({
  phrases: z.array(PhraseSchema).min(8).max(12),
});

export async function generateFillBlankGame(
  decade: string,
  category: string, // "lyrics", "slogans", "quotes", "catchphrases"
  difficulty: string
): Promise<string> {
  const prompt = `
Generate ${difficulty === 'HARD' ? 10 : 8} fill-in-the-blank challenges for ${category} from the ${decade}.

CATEGORIES:
- lyrics: Song lyrics with the key phrase blanked
- slogans: Advertising slogans and jingles
- quotes: Famous movie/TV quotes
- catchphrases: TV character catchphrases

REQUIREMENTS:
1. The blank should be the MEMORABLE part, not a random word
2. "before" text should be enough to trigger memory
3. "acceptableAnswers" should include common misspellings and variations
4. "hint" should reference the source (song name, show, product)
5. For lyrics: include artist name in hint
6. Avoid anything that could be offensive by modern standards

EXAMPLE:
{
  "before": "Where's the ",
  "blank": "beef",
  "after": "?",
  "hint": "1984 Wendy's commercial",
  "acceptableAnswers": ["beef", "Beef", "BEEF"],
  "points": 10
}

OUTPUT FORMAT (JSON only):
{
  "phrases": [...]
}
`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: FILL_BLANK_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });

  const content = message.content[0];
  if (content.type !== 'text') throw new Error('Unexpected response');
  
  const jsonMatch = content.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('No JSON found');
  
  const parsed = JSON.parse(jsonMatch[0]);
  const validated = FillBlankContentSchema.parse(parsed);
  
  const categoryTitles: Record<string, string> = {
    lyrics: 'Complete the Lyric',
    slogans: 'Finish the Slogan',
    quotes: 'Complete the Quote',
    catchphrases: 'Finish the Catchphrase',
  };
  
  const game = await prisma.game.create({
    data: {
      type: 'FILL_BLANK',
      decade: decade as any,
      difficulty: difficulty as any,
      title: `${decade} ${categoryTitles[category] || 'Fill in the Blank'}`,
      description: `Can you complete these famous ${category} from the ${decade}?`,
      timeLimit: difficulty === 'HARD' ? 90 : null,
      maxScore: validated.phrases.length * 10,
      passingScore: Math.floor(validated.phrases.length * 10 * 0.6),
      excellentScore: Math.floor(validated.phrases.length * 10 * 0.9),
      content: validated,
      resultMessages: {
        excellent: `Word perfect! The ${decade} are alive in your memory!`,
        good: `You've still got it! Those ${decade} phrases stuck with you.`,
        needsWork: `Time to break out some ${decade} greatest hits!`,
      },
    },
  });
  
  return game.id;
}
```

### Word Search Builder (Procedural)

```typescript
// src/algorithms/word-search-builder.ts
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
  // Initialize empty grid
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
```

### Daily Challenge Assembler

```typescript
// scripts/generate-daily.ts
import { prisma } from '../src/db/client';
import { generateTriviaGame } from '../src/generators/trivia-generator';
import { generateFillBlankGame } from '../src/generators/fill-blank-generator';
import { generateWordSearchGame } from '../src/generators/word-search-generator';
import { generateSequenceGame } from '../src/generators/sequence-generator';
import { generateMemoryMatchGame } from '../src/generators/memory-match-generator';

const DECADES = ['FIFTIES', 'SIXTIES', 'SEVENTIES', 'EIGHTIES', 'NINETIES'];
const TRIVIA_CATEGORIES = ['music', 'tv', 'movies', 'news', 'products'];

async function generateDailyChallenge(date: Date): Promise<void> {
  const dateStr = date.toISOString().split('T')[0];
  const slug = dateStr;
  
  // Check if already exists
  const existing = await prisma.dailyChallenge.findUnique({
    where: { slug },
  });
  
  if (existing) {
    console.log(`Daily challenge for ${dateStr} already exists`);
    return;
  }
  
  // Pick decade and categories for the day (rotate through)
  const dayOfYear = getDayOfYear(date);
  const primaryDecade = DECADES[dayOfYear % DECADES.length];
  const triviaCategory = TRIVIA_CATEGORIES[dayOfYear % TRIVIA_CATEGORIES.length];
  
  console.log(`Generating challenge for ${dateStr}: ${primaryDecade}, ${triviaCategory}`);
  
  // Generate 5 games for the day
  const gameIds: string[] = [];
  
  // 1. Featured: Main trivia (MEDIUM difficulty)
  const triviaId = await generateTriviaGame(primaryDecade, triviaCategory, 'MEDIUM');
  gameIds.push(triviaId);
  
  // 2. Fill in the Blank (EASY)
  const fillBlankId = await generateFillBlankGame(primaryDecade, 'lyrics', 'EASY');
  gameIds.push(fillBlankId);
  
  // 3. Sequence Challenge (MEDIUM)
  const sequenceId = await generateSequenceGame(primaryDecade, 'MEDIUM');
  gameIds.push(sequenceId);
  
  // 4. Word Search (EASY) - mix of decades
  const wordSearchId = await generateWordSearchGame('MIXED', triviaCategory, 'EASY');
  gameIds.push(wordSearchId);
  
  // 5. Memory Match (MEDIUM)
  const memoryMatchId = await generateMemoryMatchGame(primaryDecade, 'tv', 'MEDIUM');
  gameIds.push(memoryMatchId);
  
  // Create the daily challenge
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayName = dayNames[date.getDay()];
  
  await prisma.dailyChallenge.create({
    data: {
      publishDate: date,
      slug,
      title: `${dayName}'s Mind Workout`,
      subtitle: `Featuring ${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)}`,
      featuredGameId: triviaId,
      games: {
        connect: gameIds.map(id => ({ id })),
      },
      shareText: `I just completed today's Sharp Mind challenge! Can you beat my score? 🧠`,
      seo: {
        title: `Daily Brain Training - ${dateStr} | Sharp Mind`,
        description: `Today's brain workout features ${formatDecade(primaryDecade)} trivia and puzzles. Keep your mind sharp with our free daily challenges!`,
        keywords: [
          'brain training',
          'daily trivia',
          `${formatDecade(primaryDecade)} trivia`,
          'memory games',
          'cognitive exercises',
          'nostalgia quiz',
        ],
      },
      cacheTag: `daily-${slug}`,
      status: 'SCHEDULED',
    },
  });
  
  console.log(`✓ Generated daily challenge for ${dateStr}`);
}

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function formatDecade(decade: string): string {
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

function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// Generate for next 7 days
async function main() {
  const today = new Date();
  
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    await generateDailyChallenge(date);
  }
}

main();
```

---

## NEXT.JS 16 APPLICATION ARCHITECTURE

### Directory Structure

```
sharp-mind-app/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                    # Today's challenge
│   ├── globals.css
│   ├── sitemap.ts
│   ├── archive/
│   │   └── [date]/
│   │       └── page.tsx            # Past challenges
│   ├── game/
│   │   └── [gameId]/
│   │       └── page.tsx            # Individual game (shareable)
│   ├── leaderboard/
│   │   └── page.tsx
│   └── api/
│       ├── submit-score/
│       │   └── route.ts
│       └── revalidate/
│           └── route.ts
├── components/
│   ├── ui/                         # ShadCN
│   ├── games/
│   │   ├── trivia-game.tsx
│   │   ├── word-scramble-game.tsx
│   │   ├── memory-match-game.tsx
│   │   ├── sequence-game.tsx
│   │   ├── fill-blank-game.tsx
│   │   ├── word-search-game.tsx
│   │   └── game-wrapper.tsx        # Shared timer, score display
│   ├── results/
│   │   ├── score-display.tsx
│   │   ├── share-card.tsx
│   │   └── streak-display.tsx
│   ├── layout/
│   │   ├── header.tsx
│   │   └── footer.tsx
│   └── ads/
│       └── ad-slot.tsx
├── lib/
│   ├── db.ts
│   ├── queries.ts
│   └── utils.ts
├── stores/
│   └── game-store.ts               # Zustand for game state
└── prisma/
    └── schema.prisma
```

### Tailwind v4 Configuration

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  /* Energetic but not overwhelming */
  --color-mind-50: #f0f9ff;
  --color-mind-100: #e0f2fe;
  --color-mind-200: #bae6fd;
  --color-mind-300: #7dd3fc;
  --color-mind-400: #38bdf8;
  --color-mind-500: #0ea5e9;
  --color-mind-600: #0284c7;
  --color-mind-700: #0369a1;
  --color-mind-800: #075985;
  --color-mind-900: #0c4a6e;
  
  /* Success/Error states */
  --color-correct: #22c55e;
  --color-incorrect: #ef4444;
  --color-streak: #f59e0b;
  
  /* Large, readable fonts */
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-display: "Poppins", ui-sans-serif, system-ui, sans-serif;
  
  /* Game-specific */
  --game-card-radius: 1rem;
  --game-button-size: 3rem;
}

/* Large touch targets for older users */
body {
  font-size: 18px;
  line-height: 1.6;
}

/* Game buttons need to be large and easy to tap */
.game-option {
  min-height: 60px;
  font-size: 1.125rem;
  padding: 1rem 1.5rem;
  border-radius: 0.75rem;
  transition: all 0.2s;
}

.game-option:hover {
  transform: scale(1.02);
}

.game-option--correct {
  background: var(--color-correct);
  color: white;
  animation: pulse 0.5s;
}

.game-option--incorrect {
  background: var(--color-incorrect);
  color: white;
  animation: shake 0.5s;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}

/* Timer styling */
.timer {
  font-variant-numeric: tabular-nums;
}

.timer--warning {
  color: var(--color-streak);
  animation: pulse 1s infinite;
}

.timer--critical {
  color: var(--color-incorrect);
  animation: pulse 0.5s infinite;
}

/* Streak fire animation */
.streak-fire {
  animation: flame 0.5s ease-in-out infinite alternate;
}

@keyframes flame {
  from { transform: scale(1) rotate(-2deg); }
  to { transform: scale(1.1) rotate(2deg); }
}
```

### Today's Challenge Page

```tsx
// app/page.tsx
import { prisma } from '@/lib/db';
import { GameCard } from '@/components/games/game-card';
import { StreakDisplay } from '@/components/results/streak-display';
import { AdSlot } from '@/components/ads/ad-slot';
import { cookies } from 'next/headers';

'use cache';

async function getTodaysChallenge() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return prisma.dailyChallenge.findFirst({
    where: {
      publishDate: today,
      status: 'PUBLISHED',
    },
    include: {
      featuredGame: true,
      games: true,
    },
    cacheStrategy: { ttl: 3600, tags: ['today'] },
  });
}

export default async function TodayPage() {
  const challenge = await getTodaysChallenge();
  
  if (!challenge) {
    return (
      <div className="text-center py-12">
        <h1 className="font-display text-3xl text-mind-900 mb-4">
          Today's Challenge Coming Soon
        </h1>
        <p className="text-mind-600">
          Check back at 6 AM for today's brain workout!
        </p>
      </div>
    );
  }
  
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <header className="text-center mb-8">
        <p className="text-mind-500 font-medium mb-2">
          {new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
        <h1 className="font-display text-4xl text-mind-900 mb-2">
          {challenge.title}
        </h1>
        <p className="text-xl text-mind-600">
          {challenge.subtitle}
        </p>
      </header>
      
      {/* Streak Display (if logged in) */}
      <StreakDisplay className="mb-8" />
      
      {/* Featured Game */}
      <section className="mb-8">
        <h2 className="font-display text-2xl text-mind-800 mb-4">
          🎯 Featured Challenge
        </h2>
        <GameCard
          game={challenge.featuredGame}
          featured
        />
      </section>
      
      {/* Ad between sections */}
      <AdSlot position="between-games" className="my-8" />
      
      {/* Other Games */}
      <section>
        <h2 className="font-display text-2xl text-mind-800 mb-4">
          More Brain Workouts
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {challenge.games
            .filter(g => g.id !== challenge.featuredGameId)
            .map(game => (
              <GameCard key={game.id} game={game} />
            ))}
        </div>
      </section>
      
      {/* Daily Email CTA */}
      <section className="mt-12 p-6 bg-mind-100 rounded-xl text-center">
        <h3 className="font-display text-xl text-mind-900 mb-2">
          Never Miss a Challenge
        </h3>
        <p className="text-mind-600 mb-4">
          Get tomorrow's brain workout delivered to your inbox at 6 AM.
        </p>
        <form className="flex max-w-md mx-auto gap-2">
          <input
            type="email"
            placeholder="Enter your email"
            className="flex-1 px-4 py-3 rounded-lg border border-mind-300 text-lg"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-mind-600 text-white rounded-lg font-semibold hover:bg-mind-700"
          >
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}
```

### Trivia Game Component

```tsx
// components/games/trivia-game.tsx
'use client';

import { useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { GameWrapper } from './game-wrapper';
import { useGameStore } from '@/stores/game-store';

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
}

export function TriviaGame({
  gameId,
  title,
  content,
  timeLimit,
  maxScore,
}: TriviaGameProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [answers, setAnswers] = useState<boolean[]>([]);
  
  const { addScore, completeGame } = useGameStore();
  
  const currentQuestion = content.questions[currentIndex];
  const isLastQuestion = currentIndex === content.questions.length - 1;
  const isCorrect = selectedAnswer === currentQuestion.correctIndex;
  
  const handleAnswer = useCallback((index: number) => {
    if (selectedAnswer !== null) return; // Already answered
    
    setSelectedAnswer(index);
    setShowExplanation(true);
    
    const correct = index === currentQuestion.correctIndex;
    setAnswers(prev => [...prev, correct]);
    
    if (correct) {
      addScore(currentQuestion.points);
    }
  }, [selectedAnswer, currentQuestion, addScore]);
  
  const handleNext = useCallback(() => {
    if (isLastQuestion) {
      completeGame(gameId);
    } else {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
    }
  }, [isLastQuestion, gameId, completeGame]);
  
  const getOptionClass = (index: number) => {
    if (selectedAnswer === null) {
      return 'bg-white border-2 border-mind-200 hover:border-mind-400';
    }
    if (index === currentQuestion.correctIndex) {
      return 'game-option--correct';
    }
    if (index === selectedAnswer) {
      return 'game-option--incorrect';
    }
    return 'bg-gray-100 opacity-50';
  };
  
  return (
    <GameWrapper
      gameId={gameId}
      title={title}
      timeLimit={timeLimit}
      maxScore={maxScore}
      currentScore={answers.filter(Boolean).length * 10}
      progress={(currentIndex + 1) / content.questions.length}
    >
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex justify-between text-sm text-mind-500">
          <span>Question {currentIndex + 1} of {content.questions.length}</span>
          <span>{answers.filter(Boolean).length * 10} points</span>
        </div>
        
        {/* Question */}
        <h3 className="text-2xl font-semibold text-mind-900">
          {currentQuestion.question}
        </h3>
        
        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(index)}
              disabled={selectedAnswer !== null}
              className={cn(
                'game-option w-full text-left',
                getOptionClass(index)
              )}
            >
              <span className="font-semibold mr-3">
                {String.fromCharCode(65 + index)}.
              </span>
              {option}
            </button>
          ))}
        </div>
        
        {/* Explanation */}
        {showExplanation && (
          <div className={cn(
            'p-4 rounded-lg',
            isCorrect ? 'bg-green-50' : 'bg-red-50'
          )}>
            <p className="font-semibold mb-1">
              {isCorrect ? '✓ Correct!' : '✗ Not quite!'}
            </p>
            <p className="text-gray-700">
              {currentQuestion.explanation}
            </p>
            <button
              onClick={handleNext}
              className="mt-4 px-6 py-2 bg-mind-600 text-white rounded-lg font-semibold hover:bg-mind-700"
            >
              {isLastQuestion ? 'See Results' : 'Next Question'}
            </button>
          </div>
        )}
      </div>
    </GameWrapper>
  );
}
```

### Share Card Component

```tsx
// components/results/share-card.tsx
'use client';

import { useCallback } from 'react';
import { Button } from '@/components/ui/button';

interface ShareCardProps {
  title: string;
  score: number;
  maxScore: number;
  date: string;
  gameType: string;
}

export function ShareCard({ title, score, maxScore, date, gameType }: ShareCardProps) {
  const percentage = Math.round((score / maxScore) * 100);
  
  const shareText = `🧠 Sharp Mind - ${date}
I scored ${percentage}% on ${title}!
Can you beat my score?
https://sharpmind.com/game/${date}`;

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Sharp Mind Challenge',
          text: shareText,
          url: `https://sharpmind.com/game/${date}`,
        });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback to clipboard
      navigator.clipboard.writeText(shareText);
    }
  }, [shareText, date]);

  const handleFacebookShare = () => {
    const url = encodeURIComponent(`https://sharpmind.com/game/${date}`);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  return (
    <div className="bg-gradient-to-br from-mind-500 to-mind-700 rounded-2xl p-6 text-white text-center">
      <h3 className="font-display text-2xl mb-2">Your Result</h3>
      <div className="text-6xl font-bold mb-2">{percentage}%</div>
      <p className="text-mind-100 mb-4">
        {score} out of {maxScore} points
      </p>
      
      <div className="flex gap-3 justify-center">
        <Button
          onClick={handleShare}
          variant="secondary"
          size="lg"
          className="bg-white text-mind-700 hover:bg-mind-50"
        >
          Share Result
        </Button>
        <Button
          onClick={handleFacebookShare}
          variant="secondary"
          size="lg"
          className="bg-[#1877F2] text-white hover:bg-[#166FE5]"
        >
          Facebook
        </Button>
      </div>
    </div>
  );
}
```

---

## DEPLOYMENT & AUTOMATION

### Daily Generation Cron

```yaml
# .github/workflows/generate-daily.yml
name: Generate Daily Challenges

on:
  schedule:
    - cron: '0 4 * * *'  # 4 AM UTC (before 6 AM in most US timezones)
  workflow_dispatch:

jobs:
  generate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          repository: your-org/sharp-mind-generator
      
      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      
      - run: npm ci
      
      - name: Generate next 7 days of challenges
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
        run: npx tsx scripts/generate-daily.ts
      
      - name: Publish today's challenge
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: npx tsx scripts/publish-today.ts
      
      - name: Invalidate cache
        run: |
          curl -X POST "${{ secrets.APP_URL }}/api/revalidate" \
            -H "Authorization: Bearer ${{ secrets.REVALIDATE_SECRET }}" \
            -H "Content-Type: application/json" \
            -d '{"tag": "today"}'
      
      - name: Send daily emails
        env:
          RESEND_API_KEY: ${{ secrets.RESEND_API_KEY }}
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
        run: npx tsx scripts/send-daily-emails.ts
```

### Email Template

```typescript
// scripts/send-daily-emails.ts
import { Resend } from 'resend';
import { prisma } from '../src/db/client';

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendDailyEmails() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const challenge = await prisma.dailyChallenge.findFirst({
    where: { publishDate: today, status: 'PUBLISHED' },
  });
  
  if (!challenge) {
    console.log('No challenge to send');
    return;
  }
  
  const subscribers = await prisma.userProfile.findMany({
    where: { emailOptIn: true },
    select: { email: true, displayName: true, currentStreak: true },
  });
  
  for (const user of subscribers) {
    await resend.emails.send({
      from: 'Sharp Mind <daily@sharpmind.com>',
      to: user.email,
      subject: `🧠 ${challenge.title} - ${challenge.subtitle}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #0369a1;">${challenge.title}</h1>
          <p style="font-size: 18px; color: #64748b;">${challenge.subtitle}</p>
          
          ${user.currentStreak > 0 ? `
            <p style="background: #fef3c7; padding: 12px; border-radius: 8px;">
              🔥 You're on a ${user.currentStreak}-day streak! Keep it going!
            </p>
          ` : ''}
          
          <a href="https://sharpmind.com" 
             style="display: inline-block; background: #0ea5e9; color: white; 
                    padding: 16px 32px; border-radius: 8px; text-decoration: none;
                    font-size: 18px; font-weight: bold;">
            Start Today's Challenge →
          </a>
          
          <p style="color: #94a3b8; font-size: 14px; margin-top: 32px;">
            Unsubscribe: <a href="https://sharpmind.com/unsubscribe">Click here</a>
          </p>
        </div>
      `,
    });
    
    // Rate limit
    await new Promise(r => setTimeout(r, 100));
  }
  
  console.log(`Sent ${subscribers.length} daily emails`);
}

sendDailyEmails();
```

---

## REVENUE OPTIMIZATION CHECKLIST

- [ ] **Daily email capture** — "Get your brain workout at 6 AM"
- [ ] **Streak mechanics** — Users return daily to maintain streaks
- [ ] **Social sharing** — Pre-built share cards with scores
- [ ] **Leaderboards** — Daily and all-time (requires optional signup)
- [ ] **Ad placement** — Between games, after results (high engagement moments)
- [ ] **Core Web Vitals** — Games must be instant (client-side rendering)
- [ ] **Print-friendly** — Printable word search puzzles for offline play

---

## EXPECTED OUTPUT

1. **Complete `schema.prisma`** with all game and user models
2. **Full generator system** with all game type generators
3. **Procedural algorithms** for word search, scrambles
4. **Next.js 16 application** with all game components
5. **Zustand game state management**
6. **Email notification system** with Resend
7. **GitHub Actions** for daily generation and publishing

**START BUILDING.**