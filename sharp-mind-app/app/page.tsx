import { getTodaysChallenge } from '@/lib/queries';
import { GameCard } from '@/components/results/game-card';
import { StreakDisplay } from '@/components/results/streak-display';
import { formatDate } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { Calendar, ArrowRight, Brain, Sparkles, Mail, Clock } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function TodayPage() {
  const challenge = await getTodaysChallenge();

  if (!challenge) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16 animate-fade-in-up">
        <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-amber-100 to-amber-200 mb-6">
          <Brain className="w-12 h-12 text-amber-600" />
        </div>
        <h1 className="font-display text-4xl text-warm-900 mb-4 tracking-tight">
          Today&apos;s Challenge Coming Soon
        </h1>
        <p className="text-xl text-warm-500 mb-8 max-w-md mx-auto">
          Check back at 6 AM for today&apos;s brain workout!
        </p>
        <Link href="/archive">
          <Button variant="outline" size="lg" className="gap-2">
            <Calendar className="h-5 w-5" />
            Browse Past Challenges
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Header */}
      <header className="text-center mb-10 sm:mb-12 animate-fade-in-up">
        {/* Date badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 mb-5 rounded-full bg-white/80 border border-amber-200/60 shadow-warm-sm text-warm-600 font-medium">
          <Calendar className="h-4 w-4 text-amber-600" />
          {formatDate(new Date())}
        </div>
        
        <h1 className="font-display text-4xl sm:text-5xl text-warm-900 mb-3 tracking-tight">
          {challenge.title}
        </h1>
        <p className="text-xl text-warm-500 max-w-xl mx-auto">
          {challenge.subtitle}
        </p>
      </header>

      {/* Streak Display */}
      <div className="mb-10 sm:mb-12 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
        <StreakDisplay size="lg" className="justify-center" />
      </div>

      {/* Featured Game Section */}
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

      {/* More Games Grid */}
      {challenge.games.filter((g) => g.id !== challenge.featuredGameId).length > 0 && (
        <section className="mb-12 sm:mb-16 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="flex items-center gap-2 font-display text-2xl text-warm-800">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-teal-100 to-teal-200">
                <Brain className="h-5 w-5 text-teal-600" />
              </div>
              More Brain Workouts
            </h2>
            <Link 
              href="/archive"
              className="hidden sm:flex items-center gap-1.5 text-amber-600 hover:text-amber-700 font-medium transition-colors group"
            >
              View archive
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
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
          
          {/* Mobile archive link */}
          <div className="mt-6 text-center sm:hidden">
            <Link href="/archive">
              <Button variant="outline" className="gap-2">
                View Past Challenges
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Email CTA Section */}
      <section className="animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-amber-600 to-orange-600 p-8 sm:p-10 text-white shadow-warm-xl">
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-orange-400/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm">
                <Mail className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold">
                  Never Miss a Challenge
                </h3>
              </div>
            </div>
            
            <p className="text-amber-100 text-lg mb-6 max-w-lg">
              Get tomorrow&apos;s brain workout delivered to your inbox every morning at 6 AM.
            </p>
            
            <form className="flex flex-col sm:flex-row gap-3 max-w-md">
              <Input
                type="email"
                placeholder="Enter your email"
                className="flex-1 h-14 bg-white/95 border-0 text-warm-900 placeholder:text-warm-400 focus:ring-2 focus:ring-white/50"
              />
              <Button 
                type="submit" 
                size="lg"
                className="h-14 px-8 bg-warm-900 hover:bg-warm-800 text-white border-0 shadow-lg hover:shadow-xl"
              >
                Subscribe
              </Button>
            </form>
            
            <p className="mt-4 text-sm text-amber-200/80 flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Free forever • Unsubscribe anytime
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
