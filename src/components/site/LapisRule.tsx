"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "./motion";

/** Layered stripes echoing a cut of lapis legit; each layer draws in, like batter laid one layer at a time. */
export function LapisRule({ layers = 7, className = "" }: { layers?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div aria-hidden className={`lapis-rule ${className}`} initial={reduce ? false : "hide"} whileInView="show"
      viewport={{ once: true }} transition={{ staggerChildren: 0.09 }}>
      {Array.from({ length: layers }, (_, i) => (
        <motion.span key={i} style={{ originX: 0 }}
          variants={{ hide: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1.2, ease: EASE_OUT_EXPO } } }} />
      ))}
    </motion.div>
  );
}
