import { prisma } from '../src/db/client';

async function verify() {
  const games = await prisma.game.findMany({
    where: {
      dailyChallenges: {
        some: {
          slug: '2026-02-08'
        }
      }
    },
    select: {
      type: true,
      title: true,
      content: true,
    }
  });
  
  console.log('Games for 2026-02-08:\n');
  for (const game of games) {
    console.log(`${game.type}: ${game.title}`);
    const content = game.content as Record<string, unknown>;
    if (game.type === 'TRIVIA' && Array.isArray(content.questions)) {
      const q = content.questions[0] as { question: string };
      console.log(`  First Q: ${q.question}`);
    }
    if (game.type === 'FILL_BLANK' && Array.isArray(content.phrases)) {
      const p = content.phrases[0] as { before: string; after: string; blank: string };
      console.log(`  First phrase: "${p.before}___${p.after}" Answer: ${p.blank}`);
    }
    if (game.type === 'WORD_SEARCH' && Array.isArray(content.words)) {
      const words = content.words as Array<{ word: string }>;
      console.log(`  Words: ${words.map(w => w.word).join(', ')}`);
    }
    if (game.type === 'MEMORY_MATCH' && Array.isArray(content.pairs)) {
      const pair = content.pairs[0] as { itemA: string; itemB: string };
      console.log(`  First pair: ${pair.itemA} -> ${pair.itemB}`);
    }
    if (game.type === 'SEQUENCE' && Array.isArray(content.items)) {
      const items = content.items as Array<{ text: string; year: number }>;
      console.log(`  Events: ${items.slice(0, 3).map(i => `${i.text} (${i.year})`).join(', ')}`);
    }
    console.log('');
  }

  // Count total
  const totalChallenges = await prisma.dailyChallenge.count({
    where: {
      publishDate: {
        gte: new Date('2026-02-08'),
        lte: new Date('2026-02-14'),
      }
    }
  });

  const totalGames = await prisma.game.count();

  console.log('===================');
  console.log(`Total Challenges: ${totalChallenges}`);
  console.log(`Total Games: ${totalGames}`);

  await prisma.$disconnect();
}

verify().catch(console.error);
