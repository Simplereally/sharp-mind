import { getTodaysChallenge } from '@/lib/queries';
import { GameCard } from '@/components/results/game-card';
import { StreakDisplay } from '@/components/results/streak-display';
import { AdSlot } from '@/components/ads/ad-slot';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function TodayPage() {
  const challenge = await getTodaysChallenge();

  if (!challenge) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">🧠</div>
        <h1 className="font-display text-3xl text-mind-900 mb-4">
          Today&apos;s Challenge Coming Soon
        </h1>
        <p className="text-mind-600 mb-6">
          Check back at 6 AM for today&apos;s brain workout!
        </p>
        <Link href="/archive">
          <Button variant="outline" size="lg">
            Browse Past Challenges
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <header className="text-center mb-8">
        <p className="text-mind-500 font-medium mb-2">
          {formatDate(new Date())}
        </p>
        <h1 className="font-display text-4xl text-mind-900 mb-2">
          {challenge.title}
        </h1>
        <p className="text-xl text-mind-600">{challenge.subtitle}</p>
      </header>

      {/* Streak Display */}
      <div className="mb-8">
        <StreakDisplay size="lg" className="justify-center" />
      </div>

      {/* Featured Game */}
      <section className="mb-8">
        <h2 className="font-display text-2xl text-mind-800 mb-4 flex items-center gap-2">
          <span>🎯</span> Featured Challenge
        </h2>
        <GameCard game={challenge.featuredGame} featured />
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
            .filter((g) => g.id !== challenge.featuredGameId)
            .map((game) => (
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
          Get tomorrow&apos;s brain workout delivered to your inbox at 6 AM.
        </p>
        <form className="flex max-w-md mx-auto gap-2">
          <Input
            type="email"
            placeholder="Enter your email"
            className="flex-1"
          />
          <Button type="submit" size="lg">
            Subscribe
          </Button>
        </form>
      </section>
    </div>
  );
}
