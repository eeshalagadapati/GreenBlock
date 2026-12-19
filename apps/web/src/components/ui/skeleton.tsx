import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[var(--gb-radius-md)] bg-[var(--gb-surface-subtle)]",
        className,
      )}
      {...props}
    />
  );
}
