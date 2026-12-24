"use client";

import { m } from "framer-motion";
import { cn } from "@/helpers/cn";
import {
  animationStyles,
  animationTransition,
  type AnimationStyle,
} from "@/styles/animations";

/** Masuk pelan dari atas, sekali saja saat card terlihat. */
export function CardReveal({
  children,
  index = 0,
  className,
  animation = "scrollDown",
}: {
  children: React.ReactNode;
  index?: number;
  className?: string;
  animation?: AnimationStyle;
}) {
  return (
    <m.div
      variants={animationStyles[animation]}
      initial="hidden"
      whileInView="visible"
      exit="exit"
      viewport={{ once: true, amount: 0.1 }}
      transition={{ ...animationTransition, delay: Math.min(index, 5) * 0.03 }}
      className={cn("min-w-0", className)}
    >
      {children}
    </m.div>
  );
}
