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

async function generateDailyChallenge(date: Date): Promise<boolean> {
  const dateStr = date.toISOString().split('T')[0];
  const slug = dateStr;

  const existing = await prisma.dailyChallenge.findUnique({
    where: { slug },
  });

  if (existing) {
    return false; // Already exists
  }

  const dayOfYear = getDayOfYear(date);
  const primaryDecade = DECADES[dayOfYear % DECADES.length];
  const triviaCategory = TRIVIA_CATEGORIES[dayOfYear % TRIVIA_CATEGORIES.length];

  console.log(`  Generating ${dateStr}...`);

  const gameIds: string[] = [];

  const triviaId = await generateTriviaGame(primaryDecade, triviaCategory, 'MEDIUM');
  gameIds.push(triviaId);

  const fillBlankId = await generateFillBlankGame(primaryDecade, 'lyrics', 'EASY');
  gameIds.push(fillBlankId);

  const sequenceId = await generateSequenceGame(primaryDecade, 'MEDIUM');
  gameIds.push(sequenceId);

  const wordSearchId = await generateWordSearchGame('MIXED', triviaCategory, 'EASY');
  gameIds.push(wordSearchId);

  const memoryMatchId = await generateMemoryMatchGame(primaryDecade, 'tv', 'MEDIUM');
  gameIds.push(memoryMatchId);

  const dayName = DAY_NAMES[date.getDay()];
  const isPast = date < new Date();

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
        description: `Today's brain workout features ${formatDecade(primaryDecade)} trivia and puzzles.`,
        keywords: ['brain training', 'daily trivia', `${formatDecade(primaryDecade)} trivia`],
      },
      cacheTag: `daily-${slug}`,
      status: isPast ? 'PUBLISHED' : 'SCHEDULED',
    },
  });

  return true;
}

async function main() {
  console.log('Sharp Mind Monthly Backfill\n');
  
  const daysToBackfill = parseInt(process.env.DAYS || '30', 10);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - daysToBackfill);
  startDate.setHours(0, 0, 0, 0);

  console.log(`Backfilling ${daysToBackfill} days starting from ${startDate.toISOString().split('T')[0]}...\n`);

  let created = 0;
  let skipped = 0;

  for (let i = 0; i <= daysToBackfill; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);

    try {
      const wasCreated = await generateDailyChallenge(date);
      if (wasCreated) {
        created++;
      } else {
        skipped++;
      }
    } catch (error) {
      console.error(`  Failed: ${date.toISOString().split('T')[0]}`, error);
    }

    // Delay between generations
    await new Promise((r) => setTimeout(r, 2000));
  }

  console.log(`\n✓ Backfill complete: ${created} created, ${skipped} skipped`);
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
