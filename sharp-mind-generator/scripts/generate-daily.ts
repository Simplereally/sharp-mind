import { prisma } from '../src/db/client';
import {
  generateTriviaGame,
  generateFillBlankGame,
  generateSequenceGame,
  generateMemoryMatchGame,
  generateWordScrambleGame,
  generateWordSearchGame,
} from '../src/generators';

const DECADES = ['FIFTIES', 'SIXTIES', 'SEVENTIES', 'EIGHTIES', 'NINETIES'] as const;
const TRIVIA_CATEGORIES = ['music', 'tv', 'movies', 'news', 'products'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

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
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

async function generateDailyChallenge(date: Date): Promise<void> {
  const dateStr = date.toISOString().split('T')[0];
  const slug = dateStr;

  // Check if already exists
  const existing = await prisma.dailyChallenge.findUnique({
    where: { slug },
  });

  if (existing) {
    console.log(`✓ Daily challenge for ${dateStr} already exists`);
    return;
  }

  // Pick decade and categories for the day (rotate through)
  const dayOfYear = getDayOfYear(date);
  const primaryDecade = DECADES[dayOfYear % DECADES.length];
  const triviaCategory = TRIVIA_CATEGORIES[dayOfYear % TRIVIA_CATEGORIES.length];

  console.log(`Generating challenge for ${dateStr}: ${primaryDecade}, ${triviaCategory}`);

  const gameIds: string[] = [];

  try {
    // 1. Featured: Main trivia (MEDIUM difficulty)
    console.log('  - Generating Trivia...');
    const triviaId = await generateTriviaGame(primaryDecade, triviaCategory, 'MEDIUM');
    gameIds.push(triviaId);

    // 2. Fill in the Blank (EASY)
    console.log('  - Generating Fill in the Blank...');
    const fillBlankId = await generateFillBlankGame(primaryDecade, 'lyrics', 'EASY');
    gameIds.push(fillBlankId);

    // 3. Sequence Challenge (MEDIUM)
    console.log('  - Generating Sequence...');
    const sequenceId = await generateSequenceGame(primaryDecade, 'MEDIUM');
    gameIds.push(sequenceId);

    // 4. Word Search (EASY) - mix of decades
    console.log('  - Generating Word Search...');
    const wordSearchId = await generateWordSearchGame('MIXED', triviaCategory, 'EASY');
    gameIds.push(wordSearchId);

    // 5. Memory Match (MEDIUM)
    console.log('  - Generating Memory Match...');
    const memoryMatchId = await generateMemoryMatchGame(primaryDecade, 'tv', 'MEDIUM');
    gameIds.push(memoryMatchId);

    // Create the daily challenge
    const dayName = DAY_NAMES[date.getDay()];

    await prisma.dailyChallenge.create({
      data: {
        publishDate: date,
        slug,
        title: `${dayName}'s Mind Workout`,
        subtitle: `Featuring ${formatDecade(primaryDecade)} ${capitalizeFirst(triviaCategory)}`,
        featuredGameId: triviaId,
        games: {
          connect: gameIds.map((id) => ({ id })),
        },
        shareText: `I just completed today's Sharp Mind challenge! Can you beat my score?`,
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
  } catch (error) {
    console.error(`✗ Failed to generate challenge for ${dateStr}:`, error);
    
    // Log the error
    await prisma.generationLog.create({
      data: {
        challengeDate: date,
        gameType: 'TRIVIA', // Generic
        status: 'ERROR',
        tokensUsed: 0,
        durationMs: 0,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      },
    });
    
    throw error;
  }
}

async function main() {
  console.log('Sharp Mind Daily Challenge Generator\n');
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const daysToGenerate = parseInt(process.env.DAYS_AHEAD || '7', 10);
  
  console.log(`Generating challenges for the next ${daysToGenerate} days...\n`);

  for (let i = 0; i < daysToGenerate; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    
    try {
      await generateDailyChallenge(date);
    } catch (error) {
      console.error(`Failed to generate for day ${i + 1}, continuing...`);
    }
    
    // Small delay between days to avoid rate limiting
    if (i < daysToGenerate - 1) {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  console.log('\n✓ Generation complete!');
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
