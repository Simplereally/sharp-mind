import { getRecentChallenges } from '@/lib/queries';
import { formatDate } from '@/lib/utils';
import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calendar, ChevronRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function ArchivePage() {
  const challenges = await getRecentChallenges(30);

  return (
    <div className="max-w-4xl mx-auto">
      <header className="text-center mb-8">
        <h1 className="font-display text-4xl text-mind-900 mb-2">
          Challenge Archive
        </h1>
        <p className="text-xl text-mind-600">
          Missed a day? Catch up on past brain workouts.
        </p>
      </header>

      {challenges.length === 0 ? (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-mind-300 mx-auto mb-4" />
          <p className="text-mind-600">No past challenges available yet.</p>
          <Link href="/">
            <Button className="mt-4">Try Today&apos;s Challenge</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {challenges.map((challenge) => (
            <Link key={challenge.id} href={`/archive/${challenge.slug}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardHeader className="flex flex-row items-center justify-between py-4">
                  <div>
                    <CardTitle className="text-lg">{challenge.title}</CardTitle>
                    <CardDescription>
                      {formatDate(challenge.publishDate)} • {challenge.subtitle}
                    </CardDescription>
                  </div>
                  <ChevronRight className="h-5 w-5 text-mind-400" />
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
