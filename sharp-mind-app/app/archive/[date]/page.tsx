import { getChallengeBySlug } from '@/lib/queries';
import { GameCard } from '@/components/results/game-card';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Sparkles, Brain } from 'lucide-react';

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
      <Link 
        href="/archive" 
        className="inline-flex items-center gap-2 text-warm-500 hover:text-amber-700 font-medium mb-8 group transition-colors animate-fade-in-up"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to Archive
      </Link>

      {/* Header */}
      <header className="text-center mb-10 sm:mb-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        {/* Date badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full bg-white/80 border border-amber-200/60 shadow-warm-sm text-warm-600 font-medium">
          <Calendar className="h-4 w-4 text-amber-600" />
          {formatDate(challenge.publishDate)}
        </div>
        
        <h1 className="font-display text-4xl sm:text-5xl text-warm-900 mb-3 tracking-tight">
          {challenge.title}
        </h1>
        <p className="text-xl text-warm-500 max-w-xl mx-auto">
          {challenge.subtitle}
        </p>
      </header>

      {/* Featured Game */}
      <section className="mb-10 sm:mb-14 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="flex items-center gap-2 font-display text-2xl text-warm-800">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-amber-100 to-amber-200">
              <Sparkles className="h-5 w-5 text-amber-600" />
            </div>
            Featured Challenge
          </h2>
        </div>
        <GameCard game={challenge.featuredGame} featured />
      </section>

      {/* Other Games */}
      {challenge.games.filter((g) => g.id !== challenge.featuredGameId).length > 0 && (
        <section className="animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center gap-2 font-display text-2xl text-warm-800">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-teal-100 to-teal-200">
                <Brain className="h-5 w-5 text-teal-600" />
              </div>
              More Brain Workouts
            </h2>
          </div>
          <div className="grid md:grid-cols-2 gap-5">
            {challenge.games
              .filter((g) => g.id !== challenge.featuredGameId)
              .map((game, index) => (
                <div 
                  key={game.id}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${0.4 + index * 0.1}s` }}
                >
                  <GameCard game={game} />
                </div>
              ))}
          </div>
        </section>
      )}
      
      {/* Back to archive CTA */}
      <div className="mt-12 text-center animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <Link href="/archive">
          <Button variant="outline" size="lg" className="gap-2">
            <Calendar className="h-5 w-5" />
            Browse More Challenges
          </Button>
        </Link>
      </div>
    </div>
  );
}
