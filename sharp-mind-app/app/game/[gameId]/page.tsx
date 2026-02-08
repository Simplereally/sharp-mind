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
      <Link href="/" className="inline-flex items-center gap-2 text-mind-600 hover:text-mind-900 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Today&apos;s Challenge
      </Link>

      <GameRenderer game={game} />
    </div>
  );
}
