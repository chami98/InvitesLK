"use client";

import { motion } from "framer-motion";
import type { CSSProperties, ReactNode } from "react";
import { revealViewport } from "@/lib/motion";

const ease = [0.22, 1, 0.36, 1] as const;

type ScrollRevealProps = {
  children: ReactNode;
  className?: string;
  /** Extra delay (e.g. stagger index * 0.07) */
  delay?: number;
  /** Vertical slide distance (px) */
  y?: number;
};

export function ScrollReveal({ children, className, delay = 0, y = 32 }: ScrollRevealProps) {
  return (
    <motion.div
      className={className}
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealViewport}
      transition={{ duration: 0.58, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

type ScrollRevealLiProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  style?: CSSProperties;
};

export function ScrollRevealLi({
  children,
  className,
  delay = 0,
  y = 22,
  style,
}: ScrollRevealLiProps) {
  return (
    <motion.li
      className={className}
      style={style}
      data-reveal
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={revealViewport}
      transition={{ duration: 0.52, delay, ease }}
    >
      {children}
    </motion.li>
  );
}

/** Optional horizontal slide for variety */
export function ScrollRevealFromRight({
  children,
  className,
  delay = 0,
  x = 28,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  x?: number;
}) {
  return (
    <motion.div
      className={className}
      data-reveal
      initial={{ opacity: 0, x }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={revealViewport}
      transition={{ duration: 0.55, delay, ease }}
    >
      {children}
    </motion.div>
  );
}
