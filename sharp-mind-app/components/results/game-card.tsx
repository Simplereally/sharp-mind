import Link from 'next/link';
import { cn, getGameTypeLabel, formatDecade, getDecadeColors, getGameTypeStyles, getDifficultyLevel } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Clock, Trophy, CheckCircle, Star, Sparkles } from 'lucide-react';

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

// Difficulty dots component
function DifficultyDots({ difficulty }: { difficulty: string }) {
  const level = getDifficultyLevel(difficulty);
  const colors = {
    EASY: 'bg-emerald-500',
    MEDIUM: 'bg-amber-500',
    HARD: 'bg-rose-500',
  };
  const color = colors[difficulty as keyof typeof colors] || colors.MEDIUM;
  const difficultyLabel = difficulty.toLowerCase();
  
  return (
    <div 
      className="flex items-center gap-1" 
      role="img"
      aria-label={`Difficulty: ${difficultyLabel}, ${level} out of 3`}
    >
      {[1, 2, 3].map((dot) => (
        <div
          key={dot}
          className={cn(
            'w-2 h-2 rounded-full transition-colors',
            dot <= level ? color : 'bg-warm-200'
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

export function GameCard({ game, featured, completed, className }: GameCardProps) {
  const decadeColors = getDecadeColors(game.decade);
  const gameStyles = getGameTypeStyles(game.type);
  const gameTypeLabel = getGameTypeLabel(game.type);

  return (
    <Card
      className={cn(
        'relative overflow-hidden transition-all duration-300 group interactive-lift',
        featured && 'ring-2 ring-amber-400/50 shadow-warm-lg featured-glow',
        completed && 'opacity-80',
        className
      )}
      role="article"
      aria-label={`${game.title} - ${gameTypeLabel} game`}
    >
      {/* Featured gradient border effect */}
      {featured && (
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 opacity-20 -z-10" aria-hidden="true" />
      )}
      
      {/* Featured badge */}
      {featured && (
        <div className="absolute top-4 right-4 z-10">
          <Badge 
            variant="streak" 
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold shadow-md animate-float"
          >
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            Featured
          </Badge>
        </div>
      )}
      
      <CardHeader className={cn(featured && 'pb-4')}>
        <div className="flex items-start gap-4">
          {/* Game type icon with colored background */}
          <div className={cn('game-icon', gameStyles.iconClass, 'shadow-warm-sm')} aria-hidden="true">
            <span role="img" aria-label={gameTypeLabel}>
              {gameStyles.icon}
            </span>
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <CardTitle className={cn(
                  'text-xl leading-tight',
                  featured && 'text-2xl'
                )}>
                  {game.title}
                </CardTitle>
                <CardDescription className="mt-1 text-warm-500">
                  {gameTypeLabel}
                </CardDescription>
              </div>
              
              {/* Completion indicator */}
              {completed && (
                <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-emerald-100" aria-label="Completed">
                  <CheckCircle className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                  <span className="sr-only">Game completed</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        <p className={cn(
          'text-warm-600 mb-5 leading-relaxed',
          featured && 'text-lg'
        )}>
          {game.description}
        </p>

        {/* Metadata badges */}
        <div className="flex flex-wrap items-center gap-2 mb-5" role="list" aria-label="Game details">
          {/* Decade badge with decade-specific color */}
          <div role="listitem">
            <Badge variant={decadeColors.variant}>
              {formatDecade(game.decade)}
            </Badge>
          </div>
          
          {/* Difficulty indicator */}
          <div role="listitem" className="flex items-center gap-2 px-3 py-1 rounded-full bg-warm-100 border border-warm-200">
            <DifficultyDots difficulty={game.difficulty} />
            <span className="text-sm font-medium text-warm-600 capitalize">
              {game.difficulty.toLowerCase()}
            </span>
          </div>
          
          {/* Time limit */}
          {game.timeLimit && (
            <div role="listitem">
              <Badge variant="subtle" className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span aria-label={`Time limit: ${Math.floor(game.timeLimit / 60)} minutes ${game.timeLimit % 60} seconds`}>
                  {Math.floor(game.timeLimit / 60)}:{(game.timeLimit % 60)
                    .toString()
                    .padStart(2, '0')}
                </span>
              </Badge>
            </div>
          )}
          
          {/* Max score */}
          <div role="listitem">
            <Badge variant="subtle" className="flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
              <span aria-label={`Maximum score: ${game.maxScore} points`}>
                {game.maxScore} pts
              </span>
            </Badge>
          </div>
        </div>

        {/* Play button */}
        <Link href={`/game/${game.id}`} className="block">
          <Button
            className={cn(
              'w-full group/btn btn-press',
              featured && 'h-14 text-xl'
            )}
            size={featured ? 'lg' : 'default'}
            variant={completed ? 'outline' : 'default'}
          >
            {completed ? (
              <>
                <Play className="h-5 w-5" aria-hidden="true" />
                Play Again
              </>
            ) : (
              <>
                {featured ? (
                  <Sparkles className="h-5 w-5 transition-transform group-hover/btn:scale-110" aria-hidden="true" />
                ) : (
                  <Play className="h-5 w-5 transition-transform group-hover/btn:scale-110" aria-hidden="true" />
                )}
                {featured ? "Start Today's Challenge" : 'Start Game'}
              </>
            )}
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
