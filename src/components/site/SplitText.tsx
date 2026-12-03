"use client";
import { motion, useReducedMotion } from "motion/react";
import { EASE_OUT_EXPO } from "./motion";

type Props = { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string; delay?: number; onLoad?: boolean };

/** Each word rises out of its own mask, staggered. Plays on scroll, or on load for the hero. */
export function SplitText({ text, as = "h2", className, delay = 0, onLoad = false }: Props) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  if (reduce) { const Plain = as; return <Plain className={className}>{text}</Plain>; }
  const words = text.split(/\s+/);
  const trigger = onLoad ? { animate: "show" } : { whileInView: "show", viewport: { once: true, margin: "0px 0px -12% 0px" } };
  return (
    <Tag className={className} aria-label={text} initial="hide" {...trigger} transition={{ staggerChildren: 0.07, delayChildren: delay }}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-top">
          <motion.span className="inline-block will-change-transform"
            variants={{ hide: { y: "110%", rotate: 3 }, show: { y: "0%", rotate: 0, transition: { duration: 1.1, ease: EASE_OUT_EXPO } } }}>
            {w}
          </motion.span>
          {i < words.length - 1 && " "}
        </span>
      ))}
    </Tag>
  );
}
