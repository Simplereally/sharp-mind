import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getGameTypeLabel, getGameTypeIcon, formatDecade } from '@/lib/utils';
import { Play, Clock, Trophy, CheckCircle } from 'lucide-react';

interface GameCardProps {
  game: {
    id: string;
    type: string;
    title: string;
    description: string;
    decade: string;
    difficulty: string;
    timeLimit: number | null;
    maxScore: number;
  };
  featured?: boolean;
  completed?: boolean;
  className?: string;
}

export function GameCard({ game, featured, completed, className }: GameCardProps) {
  const difficultyColors: Record<string, string> = {
    EASY: 'bg-green-100 text-green-700',
    MEDIUM: 'bg-amber-100 text-amber-700',
    HARD: 'bg-red-100 text-red-700',
  };

  return (
    <Card
      className={cn(
        'transition-all hover:shadow-md',
        featured && 'ring-2 ring-mind-500 shadow-lg',
        completed && 'opacity-75',
        className
      )}
    >
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{getGameTypeIcon(game.type)}</span>
            <div>
              <CardTitle className="text-xl">{game.title}</CardTitle>
              <CardDescription>{getGameTypeLabel(game.type)}</CardDescription>
            </div>
          </div>
          {completed && (
            <CheckCircle className="h-6 w-6 text-correct flex-shrink-0" />
          )}
        </div>
      </CardHeader>

      <CardContent>
        <p className="text-mind-600 mb-4">{game.description}</p>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="default">{formatDecade(game.decade)}</Badge>
          <Badge className={difficultyColors[game.difficulty]}>
            {game.difficulty.toLowerCase()}
          </Badge>
          {game.timeLimit && (
            <Badge variant="default" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {Math.floor(game.timeLimit / 60)}:{(game.timeLimit % 60)
                .toString()
                .padStart(2, '0')}
            </Badge>
          )}
          <Badge variant="default" className="flex items-center gap-1">
            <Trophy className="h-3 w-3" />
            {game.maxScore} pts
          </Badge>
        </div>

        {/* Play button */}
        <Link href={`/game/${game.id}`}>
          <Button
            className="w-full"
            size="lg"
            variant={completed ? 'outline' : 'default'}
          >
            <Play className="h-5 w-5" />
            {completed ? 'Play Again' : 'Start Game'}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
