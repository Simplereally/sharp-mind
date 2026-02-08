import { getGameById } from '@/lib/queries';
import { notFound } from 'next/navigation';
import { GameRenderer } from './game-renderer';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

interface GamePageProps {
  params: Promise<{ gameId: string }>;
}

export default async function GamePage({ params }: GamePageProps) {
  const { gameId } = await params;
  const game = await getGameById(gameId);

  if (!game) {
    notFound();
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link 
        href="/" 
        className="inline-flex items-center gap-2 text-warm-500 hover:text-amber-700 font-medium mb-6 group transition-colors"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        Back to Today&apos;s Challenge
      </Link>

      <GameRenderer game={game} />
    </div>
  );
}
