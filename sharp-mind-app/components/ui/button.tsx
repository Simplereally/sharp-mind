import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-lg font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 btn-press',
  {
    variants: {
      variant: {
        default: 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-warm hover:from-amber-600 hover:to-amber-700 hover:shadow-warm-md active:scale-[0.98]',
        secondary: 'bg-amber-100 text-amber-800 hover:bg-amber-200 active:bg-amber-300',
        outline: 'border-2 border-amber-300 bg-white text-amber-700 hover:bg-amber-50 hover:border-amber-400 active:bg-amber-100',
        ghost: 'text-warm-600 hover:bg-amber-50 hover:text-amber-700 active:bg-amber-100',
        destructive: 'bg-gradient-to-r from-rose-500 to-rose-600 text-white shadow-warm hover:from-rose-600 hover:to-rose-700 active:scale-[0.98]',
        success: 'bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-warm hover:from-emerald-600 hover:to-emerald-700 active:scale-[0.98]',
        teal: 'bg-gradient-to-r from-teal-500 to-teal-600 text-white shadow-warm hover:from-teal-600 hover:to-teal-700 active:scale-[0.98]',
      },
      size: {
        default: 'h-12 px-6 py-3',
        sm: 'h-10 px-4 py-2 text-base rounded-lg',
        lg: 'h-14 px-8 py-4 text-xl',
        xl: 'h-16 px-10 py-5 text-xl',
        icon: 'h-12 w-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
