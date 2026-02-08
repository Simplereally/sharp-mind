import { getRecentChallenges } from '@/lib/queries';
import { formatDate, formatShortDate } from '@/lib/utils';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronRight, Clock, Brain } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ArchivePage() {
  const challenges = await getRecentChallenges(30);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <header className="text-center mb-10 sm:mb-12 animate-fade-in-up">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-amber-200 mb-5">
          <Calendar className="h-8 w-8 text-amber-600" />
        </div>
        <h1 className="font-display text-4xl sm:text-5xl text-warm-900 mb-3 tracking-tight">
          Challenge Archive
        </h1>
        <p className="text-xl text-warm-500 max-w-lg mx-auto">
          Missed a day? Catch up on past brain workouts and keep your mind sharp.
        </p>
      </header>

      {challenges.length === 0 ? (
        <div className="text-center py-16 animate-fade-in-up">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-warm-100 mb-5">
            <Calendar className="h-10 w-10 text-warm-400" />
          </div>
          <h2 className="text-2xl font-display text-warm-700 mb-2">No Past Challenges Yet</h2>
          <p className="text-warm-500 mb-6">Check back soon for archived brain workouts.</p>
          <Link href="/">
            <Button className="gap-2">
              <Brain className="h-5 w-5" />
              Try Today&apos;s Challenge
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {challenges.map((challenge, index) => (
            <Link 
              key={challenge.id} 
              href={`/archive/${challenge.slug}`}
              className="block animate-fade-in-up"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <Card className="group hover:-translate-y-1 cursor-pointer">
                <CardHeader className="flex flex-row items-center gap-4 py-5 px-6">
                  {/* Date badge */}
                  <div className="hidden sm:flex flex-col items-center justify-center w-16 h-16 rounded-xl bg-gradient-to-br from-amber-50 to-amber-100 border border-amber-200/60 flex-shrink-0">
                    <span className="text-2xl font-bold text-amber-700">
                      {new Date(challenge.publishDate).getDate()}
                    </span>
                    <span className="text-xs font-medium text-amber-600 uppercase">
                      {new Date(challenge.publishDate).toLocaleDateString('en-US', { month: 'short' })}
                    </span>
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg sm:text-xl group-hover:text-amber-700 transition-colors">
                      {challenge.title}
                    </CardTitle>
                    <CardDescription className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="sm:hidden flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5" />
                        {formatShortDate(challenge.publishDate)}
                      </span>
                      <span className="hidden sm:inline">
                        {formatDate(challenge.publishDate)}
                      </span>
                      <span className="hidden sm:inline text-warm-300">•</span>
                      <span>{challenge.subtitle}</span>
                    </CardDescription>
                    
                    {/* Subtitle */}
                    <p className="text-sm text-warm-400 mt-1">{challenge.subtitle}</p>
                  </div>
                  
                  {/* Arrow */}
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors flex-shrink-0">
                    <ChevronRight className="h-5 w-5 text-amber-600 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
