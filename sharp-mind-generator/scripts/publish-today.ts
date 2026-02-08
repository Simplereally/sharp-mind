import { prisma } from '../src/db/client';

async function main() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const dateStr = today.toISOString().split('T')[0];

  console.log(`Publishing challenge for ${dateStr}...`);

  const result = await prisma.dailyChallenge.updateMany({
    where: {
      publishDate: today,
      status: 'SCHEDULED',
    },
    data: {
      status: 'PUBLISHED',
      publishTime: new Date(),
    },
  });

  if (result.count > 0) {
    console.log(`✓ Published ${result.count} challenge(s) for today`);
  } else {
    console.log('No scheduled challenges found for today');
    
    // Check if already published
    const existing = await prisma.dailyChallenge.findFirst({
      where: {
        publishDate: today,
        status: 'PUBLISHED',
      },
    });
    
    if (existing) {
      console.log('(Challenge was already published)');
    } else {
      console.error('WARNING: No challenge exists for today!');
      process.exit(1);
    }
  }

  // Archive old challenges (older than 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const archived = await prisma.dailyChallenge.updateMany({
    where: {
      publishDate: { lt: thirtyDaysAgo },
      status: 'PUBLISHED',
    },
    data: {
      status: 'ARCHIVED',
    },
  });
  
  if (archived.count > 0) {
    console.log(`✓ Archived ${archived.count} old challenge(s)`);
  }
}

main()
  .catch((error) => {
    console.error('Error:', error);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
