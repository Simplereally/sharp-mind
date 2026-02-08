import { MetadataRoute } from 'next';
import { prisma } from '@/lib/db';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://sharpmind.com';

  // Get all published challenges
  const challenges = await prisma.dailyChallenge.findMany({
    where: {
      status: { in: ['PUBLISHED', 'ARCHIVED'] },
    },
    select: {
      slug: true,
      publishDate: true,
    },
    orderBy: { publishDate: 'desc' },
  });

  const challengeUrls = challenges.map((challenge) => ({
    url: `${baseUrl}/archive/${challenge.slug}`,
    lastModified: challenge.publishDate,
    changeFrequency: 'never' as const,
    priority: 0.6,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: `${baseUrl}/archive`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/leaderboard`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.7,
    },
    ...challengeUrls,
  ];
}
