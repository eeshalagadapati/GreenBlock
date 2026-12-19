"use client";

import type { ReactNode } from "react";
import { motion, MotionConfig } from "motion/react";

const STANDARD_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function GreenBlockMotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export function FadeIn({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay, ease: STANDARD_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
