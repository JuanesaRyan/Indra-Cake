"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useMotionValue, useReducedMotion } from "motion/react";

type Img = { id: string; url: string; alt: string };
const SPEED = 38; // px per second, drifting left

/** Photos drift left on their own; visitors can drag the strip either way, and it picks up again after. */
export function GalleryMarquee({ images }: { images: Img[] }) {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [setWidth, setSetWidth] = useState(0);
  const dragging = useRef(false);
  const hovering = useRef(false);
  const moved = useRef(0);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    // Three identical copies; one copy's width is a third of the track.
    const ro = new ResizeObserver(() => {
      const w = el.scrollWidth / 3;
      setSetWidth(w);
      x.set(-w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [x]);

  useAnimationFrame((_, delta) => {
    if (!setWidth || dragging.current) return;
    let next = x.get();
    if (!reduce && !hovering.current) next -= (SPEED * Math.min(delta, 64)) / 1000;
    // Keep the middle copy in view so there is always a copy on both sides to drag into.
    if (next <= -2 * setWidth) next += setWidth;
    if (next > -setWidth) next -= setWidth;
    x.set(next);
  });

  const loop = [...images, ...images, ...images];
  return (
    <div className="overflow-hidden" onPointerEnter={(e) => { if (e.pointerType === "mouse") hovering.current = true; }}
      onPointerLeave={() => { hovering.current = false; }}>
      <motion.div ref={track} className="flex w-max cursor-grab gap-4 pb-4 active:cursor-grabbing" style={{ x }}
        drag="x" dragMomentum={false} dragElastic={0}
        onDragStart={() => { dragging.current = true; moved.current = 0; }}
        onDrag={(_, info) => { moved.current = Math.abs(info.offset.x); }}
        onDragEnd={() => { dragging.current = false; }}
        onClickCapture={(e) => { if (moved.current > 6) { e.preventDefault(); e.stopPropagation(); } }}>
        {loop.map((g, i) => (
          <Link key={`${g.id}-${i}`} href="/gallery" draggable={false} aria-hidden={i >= images.length * 2 || i < images.length} tabIndex={i >= images.length && i < images.length * 2 ? 0 : -1}
            className={`relative block shrink-0 overflow-hidden bg-cream ${i % 3 === 0 ? "aspect-[3/4] w-[68vw] sm:w-[22rem]" : "aspect-square w-[56vw] self-end sm:w-[18rem]"}`}>
            <Image src={g.url} alt={i >= images.length && i < images.length * 2 ? g.alt : ""} fill draggable={false}
              sizes="(min-width:640px) 22rem, 68vw" className="select-none object-cover transition-transform duration-[1.4s] ease-[var(--ease-soft)] hover:scale-[1.04]" />
          </Link>
        ))}
      </motion.div>
    </div>
  );
}
