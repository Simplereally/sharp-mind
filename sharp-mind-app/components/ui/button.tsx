import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-lg font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mind-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-mind-600 text-white hover:bg-mind-700 active:bg-mind-800',
        secondary: 'bg-mind-100 text-mind-900 hover:bg-mind-200 active:bg-mind-300',
        outline: 'border-2 border-mind-300 bg-white text-mind-700 hover:bg-mind-50 active:bg-mind-100',
        ghost: 'text-mind-600 hover:bg-mind-100 active:bg-mind-200',
        destructive: 'bg-red-500 text-white hover:bg-red-600 active:bg-red-700',
        success: 'bg-correct text-white hover:opacity-90',
      },
      size: {
        default: 'h-12 px-6 py-3',
        sm: 'h-10 px-4 py-2 text-base',
        lg: 'h-14 px-8 py-4 text-xl',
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
