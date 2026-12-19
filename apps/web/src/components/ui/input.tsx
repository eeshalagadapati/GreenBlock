import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", hasError = false, ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        aria-invalid={hasError || undefined}
        className={cn(
          "flex h-11 w-full rounded-[var(--gb-radius-md)] border bg-[var(--gb-surface-card)] px-3.5 text-sm text-[var(--gb-ink)] shadow-[var(--gb-shadow-xs)] transition-colors placeholder:text-[var(--gb-ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[var(--gb-surface-subtle)] disabled:opacity-60",
          hasError
            ? "border-[var(--gb-danger-ink)] focus-visible:ring-[var(--gb-danger-ink)]"
            : "border-[var(--gb-border)] hover:border-[var(--gb-border-strong)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Input.displayName = "Input";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, hasError = false, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        aria-invalid={hasError || undefined}
        className={cn(
          "flex min-h-[108px] w-full rounded-[var(--gb-radius-md)] border bg-[var(--gb-surface-card)] px-3.5 py-2.5 text-sm text-[var(--gb-ink)] shadow-[var(--gb-shadow-xs)] transition-colors placeholder:text-[var(--gb-ink-muted)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring)] focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:bg-[var(--gb-surface-subtle)] disabled:opacity-60",
          hasError
            ? "border-[var(--gb-danger-ink)] focus-visible:ring-[var(--gb-danger-ink)]"
            : "border-[var(--gb-border)] hover:border-[var(--gb-border-strong)]",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-sm font-medium leading-none text-[var(--gb-ink)]", className)}
      {...props}
    />
  );
}
