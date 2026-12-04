"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_IN_OUT_QUART } from "./motion";

/** A curtain lifts off the photo while the photo settles from a slight zoom. */
export function ImageReveal({ children, className = "", onLoad = false, delay = 0 }: { children: React.ReactNode; className?: string; onLoad?: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  const trigger = onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -15% 0px" } };
  return (
    <motion.div className={className} initial="hide" {...trigger}
      variants={{ hide: { clipPath: "inset(100% 0% 0% 0%)" }, show: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.5, delay, ease: EASE_IN_OUT_QUART } } }}>
      <motion.div className="absolute inset-0"
        variants={{ hide: { scale: 1.18 }, show: { scale: 1, transition: { duration: 2.2, delay, ease: [0.22, 1, 0.36, 1] } } }}>
        {children}
      </motion.div>
    </motion.div>
  );
}
