import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--gb-radius-pill)] text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--gb-primary)] text-[var(--gb-primary-foreground)] shadow-[var(--gb-shadow-xs)] hover:bg-[var(--gb-primary-hover)]",
        accent:
          "bg-[var(--gb-lime)] text-[var(--gb-lime-ink)] shadow-[var(--gb-shadow-xs)] hover:bg-[var(--gb-lime-hover)]",
        secondary:
          "bg-[var(--gb-shell)] text-white shadow-[var(--gb-shadow-xs)] hover:bg-[#1f2426]",
        outline:
          "border border-[var(--gb-border)] bg-[var(--gb-surface-card)] text-[var(--gb-ink)] shadow-[var(--gb-shadow-xs)] hover:border-[var(--gb-border-strong)] hover:bg-[var(--gb-surface-subtle)]",
        ghost: "text-[var(--gb-ink-secondary)] hover:bg-black/[0.05] hover:text-[var(--gb-ink)]",
        destructive:
          "bg-[var(--gb-danger-ink)] text-white shadow-[var(--gb-shadow-xs)] hover:bg-[#7d1b15]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs",
        md: "h-10 px-4.5 text-sm",
        lg: "h-11 px-6 text-sm",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      >
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
