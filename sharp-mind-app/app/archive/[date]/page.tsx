import { getChallengeBySlug } from '@/lib/queries';
import { GameCard } from '@/components/results/game-card';
import { AdSlot } from '@/components/ads/ad-slot';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

interface ArchiveDatePageProps {
  params: Promise<{ date: string }>;
}

export default async function ArchiveDatePage({ params }: ArchiveDatePageProps) {
  const { date } = await params;
  const challenge = await getChallengeBySlug(date);

  if (!challenge) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back link */}
      <Link href="/archive" className="inline-flex items-center gap-2 text-mind-600 hover:text-mind-900 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Archive
      </Link>

      {/* Header */}
      <header className="text-center mb-8">
        <p className="text-mind-500 font-medium mb-2">
          {formatDate(challenge.publishDate)}
        </p>
        <h1 className="font-display text-4xl text-mind-900 mb-2">
          {challenge.title}
        </h1>
        <p className="text-xl text-mind-600">{challenge.subtitle}</p>
      </header>

      {/* Featured Game */}
      <section className="mb-8">
        <h2 className="font-display text-2xl text-mind-800 mb-4 flex items-center gap-2">
          <span>🎯</span> Featured Challenge
        </h2>
        <GameCard game={challenge.featuredGame} featured />
      </section>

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
    </div>
  );
}
