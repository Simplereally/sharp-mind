import { getLeaderboard } from '@/lib/queries';
import { getDateSlug, formatDate } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trophy, Medal, Award } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const today = getDateSlug();
  const leaderboard = await getLeaderboard(today, 20);

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-amber-500" />;
      case 2:
        return <Medal className="h-6 w-6 text-gray-400" />;
      case 3:
        return <Award className="h-6 w-6 text-amber-700" />;
      default:
        return <span className="w-6 text-center font-bold text-mind-500">{rank}</span>;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <header className="text-center mb-8">
        <h1 className="font-display text-4xl text-mind-900 mb-2">
          Today&apos;s Leaderboard
        </h1>
        <p className="text-xl text-mind-600">{formatDate(new Date())}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Top Scorers</CardTitle>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 ? (
            <p className="text-center text-mind-500 py-8">
              No scores yet today. Be the first!
            </p>
          ) : (
            <div className="space-y-3">
              {leaderboard.map((entry, index) => (
                <div
                  key={entry.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-mind-50"
                >
                  {getRankIcon(index + 1)}
                  <div className="flex-1">
                    <p className="font-semibold text-mind-900">
                      {entry.user?.displayName || 'Anonymous'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-mind-900">
                      {Math.round(entry.percentage)}%
                    </p>
                    <p className="text-sm text-mind-500">
                      {entry.score}/{entry.maxScore}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
