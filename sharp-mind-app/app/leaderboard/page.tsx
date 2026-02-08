import { getLeaderboard } from '@/lib/queries';
import { getDateSlug, formatDate } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Medal, Award, Crown, Star, Brain } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function LeaderboardPage() {
  const today = getDateSlug();
  const leaderboard = await getLeaderboard(today, 20);

  const getRankDisplay = (rank: number) => {
    switch (rank) {
      case 1:
        return (
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-500 shadow-warm">
            <Crown className="h-5 w-5 text-white" />
          </div>
        );
      case 2:
        return (
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-warm-300 to-warm-400 shadow-warm-sm">
            <Medal className="h-5 w-5 text-white" />
          </div>
        );
      case 3:
        return (
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-700 shadow-warm-sm">
            <Award className="h-5 w-5 text-white" />
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-warm-100 border border-warm-200">
            <span className="font-bold text-warm-600">{rank}</span>
          </div>
        );
    }
  };

  const getRowStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-amber-50 to-amber-100/50 border-amber-200';
      case 2:
        return 'bg-gradient-to-r from-warm-50 to-warm-100/50 border-warm-200';
      case 3:
        return 'bg-gradient-to-r from-orange-50 to-orange-100/50 border-orange-200';
      default:
        return 'bg-white hover:bg-amber-50/50 border-warm-100';
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <header className="text-center mb-10 sm:mb-12 animate-fade-in-up">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-500 mb-5 shadow-warm-lg">
          <Trophy className="h-8 w-8 text-white" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl text-warm-900 mb-3 tracking-tight">
          Today&apos;s Leaderboard
        </h1>
        <p className="text-xl text-warm-500">{formatDate(new Date())}</p>
      </header>

      <Card className="animate-fade-in-up overflow-hidden" style={{ animationDelay: '0.1s' }}>
        <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-warm-800">
              <Star className="h-5 w-5 text-amber-500" />
              Top Scorers
            </CardTitle>
            <span className="text-sm font-medium text-warm-500 bg-white px-3 py-1 rounded-full border border-amber-200">
              {leaderboard.length} players
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {leaderboard.length === 0 ? (
            <div className="text-center py-16 px-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-warm-100 mb-4">
                <Brain className="h-8 w-8 text-warm-400" />
              </div>
              <h3 className="text-xl font-display text-warm-700 mb-2">No Scores Yet</h3>
              <p className="text-warm-500 mb-6">
                Be the first to complete today&apos;s challenge!
              </p>
              <Link href="/">
                <Button className="gap-2">
                  <Trophy className="h-5 w-5" />
                  Play Now
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-warm-100">
              {leaderboard.map((entry, index) => (
                <div
                  key={entry.id}
                  className={`flex items-center gap-4 p-4 sm:p-5 border-l-4 transition-colors ${getRowStyle(index + 1)}`}
                  style={{ animationDelay: `${0.15 + index * 0.05}s` }}
                >
                  {/* Rank */}
                  {getRankDisplay(index + 1)}
                  
                  {/* Player info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-warm-900 truncate">
                      {entry.user?.displayName || 'Anonymous Player'}
                    </p>
                    {index < 3 && (
                      <p className="text-sm text-warm-500">
                        {index === 0 ? '🏆 Champion' : index === 1 ? '🥈 Runner-up' : '🥉 Third place'}
                      </p>
                    )}
                  </div>
                  
                  {/* Score */}
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gradient-amber">
                      {Math.round(entry.percentage)}%
                    </p>
                    <p className="text-sm text-warm-500">
                      {entry.score}/{entry.maxScore} pts
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* CTA */}
      <div className="mt-8 text-center animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
        <p className="text-warm-500 mb-4">Think you can beat these scores?</p>
        <Link href="/">
          <Button variant="outline" size="lg" className="gap-2">
            <Brain className="h-5 w-5" />
            Take Today&apos;s Challenge
          </Button>
        </Link>
      </div>
    </div>
  );
}
