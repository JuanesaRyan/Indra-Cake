"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "./motion";

export function Reveal({ children, delay = 0, className, onLoad = false }: { children: React.ReactNode; delay?: number; className?: string; onLoad?: boolean }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const to = { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } };
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24, filter: "blur(6px)" }}
      {...(onLoad ? { animate: to } : { whileInView: to, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
      transition={{ duration: 1.2, delay, ease: EASE_OUT_EXPO }}>
      {children}
    </motion.div>
  );
}
