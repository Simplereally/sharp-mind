import { prisma } from './db';
import type { Game, DailyChallenge } from '@prisma/client';

export type ChallengeWithGames = DailyChallenge & {
  featuredGame: Game;
  games: Game[];
};

/**
 * Get today's date as YYYY-MM-DD string in local timezone
 */
function getTodaySlug(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export async function getTodaysChallenge(): Promise<ChallengeWithGames | null> {
  const todaySlug = getTodaySlug();
  
  // Query by slug (YYYY-MM-DD) to avoid timezone issues
  // Allow PUBLISHED or SCHEDULED content for today (auto-publish on date)
  return prisma.dailyChallenge.findFirst({
    where: {
      slug: todaySlug,
      status: { in: ['PUBLISHED', 'SCHEDULED'] },
    },
    include: {
      featuredGame: true,
      games: true,
    },
  });
}

export async function getChallengeByDate(date: string): Promise<ChallengeWithGames | null> {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  return prisma.dailyChallenge.findFirst({
    where: {
      publishDate: targetDate,
      status: { in: ['PUBLISHED', 'ARCHIVED'] },
    },
    include: {
      featuredGame: true,
      games: true,
    },
  });
}

export async function getChallengeBySlug(slug: string): Promise<ChallengeWithGames | null> {
  return prisma.dailyChallenge.findUnique({
    where: { slug },
    include: {
      featuredGame: true,
      games: true,
    },
  });
}

export async function getGameById(gameId: string): Promise<Game | null> {
  return prisma.game.findUnique({
    where: { id: gameId },
  });
}

export async function getRecentChallenges(limit: number = 7): Promise<DailyChallenge[]> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return prisma.dailyChallenge.findMany({
    where: {
      publishDate: { lt: today },
      status: { in: ['PUBLISHED', 'ARCHIVED'] },
    },
    orderBy: { publishDate: 'desc' },
    take: limit,
  });
}

export async function getLeaderboard(date: string, limit: number = 10) {
  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);
  
  return prisma.gameResult.findMany({
    where: {
      challengeDate: targetDate,
      userId: { not: null },
    },
    include: {
      user: {
        select: {
          displayName: true,
        },
      },
    },
    orderBy: { percentage: 'desc' },
    take: limit,
  });
}

export async function submitScore(data: {
  gameId: string;
  userId?: string;
  score: number;
  maxScore: number;
  timeSpent: number;
  challengeDate: Date;
}) {
  const percentage = (data.score / data.maxScore) * 100;
  
  // Check if personal best
  let isPersonalBest = false;
  if (data.userId) {
    const previousBest = await prisma.gameResult.findFirst({
      where: {
        userId: data.userId,
        gameId: data.gameId,
      },
      orderBy: { percentage: 'desc' },
    });
    
    isPersonalBest = !previousBest || percentage > previousBest.percentage;
  }
  
  const result = await prisma.gameResult.create({
    data: {
      gameId: data.gameId,
      userId: data.userId,
      score: data.score,
      maxScore: data.maxScore,
      percentage,
      timeSpent: data.timeSpent,
      challengeDate: data.challengeDate,
      isPersonalBest,
    },
  });
  
  // Update user stats if logged in
  if (data.userId) {
    await prisma.userProfile.update({
      where: { id: data.userId },
      data: {
        totalGamesPlayed: { increment: 1 },
        totalScore: { increment: data.score },
        lastActiveAt: new Date(),
      },
    });
  }
  
  return result;
}
