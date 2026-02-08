import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold transition-colors border',
  {
    variants: {
      variant: {
        default: 'bg-amber-100 text-amber-700 border-amber-200',
        success: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        warning: 'bg-amber-100 text-amber-700 border-amber-200',
        error: 'bg-rose-100 text-rose-700 border-rose-200',
        streak: 'bg-gradient-to-r from-amber-400 to-orange-500 text-white border-transparent',
        // Decade variants
        fifties: 'bg-pink-100 text-pink-700 border-pink-200',
        sixties: 'bg-violet-100 text-violet-700 border-violet-200',
        seventies: 'bg-orange-100 text-orange-700 border-orange-200',
        eighties: 'bg-cyan-100 text-cyan-700 border-cyan-200',
        nineties: 'bg-lime-100 text-lime-700 border-lime-200',
        mixed: 'bg-amber-100 text-amber-700 border-amber-200',
        // Difficulty variants
        easy: 'bg-emerald-100 text-emerald-700 border-emerald-200',
        medium: 'bg-amber-100 text-amber-700 border-amber-200',
        hard: 'bg-rose-100 text-rose-700 border-rose-200',
        // Outline style
        outline: 'bg-transparent text-warm-600 border-warm-300',
        // Subtle style
        subtle: 'bg-warm-100 text-warm-600 border-warm-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
