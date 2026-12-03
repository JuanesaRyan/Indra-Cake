"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useReducedMotion, type PanInfo } from "motion/react";

type Img = { id: string; url: string; alt: string };

const AUTOPLAY_MS = 5000;
const SPRING = { type: "spring", stiffness: 260, damping: 34, mass: 0.9 } as const;

/** Swipe or drag between photos; advances on its own and pauses while the visitor is looking or touching. */
export function ProductGallery({ images }: { images: Img[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [width, setWidth] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const n = images.length;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const snapTo = useCallback((i: number) => {
    animate(x, -i * width, reduce ? { duration: 0 } : SPRING);
  }, [x, width, reduce]);

  useEffect(() => { snapTo(index); }, [index, snapTo]);

  useEffect(() => {
    if (reduce || hold || n < 2) return;
    // Restart the countdown on every slide change so a manual pick gets a full interval too.
    const id = setTimeout(() => setIndex((i) => (i + 1) % n), AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [reduce, hold, n, index]);

  const go = (i: number) => setIndex((i + n) % n);

  function onDragEnd(_: unknown, info: PanInfo) {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    const next = swipe < -width / 5 ? Math.min(index + 1, n - 1) : swipe > width / 5 ? Math.max(index - 1, 0) : index;
    if (next === index) snapTo(index);
    else setIndex(next);
    setHold(false);
  }

  if (!n) return <div className="aspect-[4/5] bg-cream" />;

  return (
    <div className="flex min-w-0 flex-col-reverse gap-4 md:flex-row">
      {n > 1 && (
        <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-col md:overflow-visible md:px-0" aria-label="Foto produk">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button type="button" onClick={() => go(i)} aria-label={`Tampilkan foto ${i + 1}`} aria-pressed={i === index}
                className={`relative block size-20 overflow-hidden border transition-[opacity,border-color] duration-300 md:size-24 ${i === index ? "border-cocoa" : "border-transparent opacity-60 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <section aria-roledescription="carousel" aria-label="Galeri foto produk"
        className="group relative min-w-0 flex-1"
        onPointerEnter={(e) => { if (e.pointerType === "mouse") setHold(true); }}
        onPointerLeave={(e) => { if (e.pointerType === "mouse") setHold(false); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(index + 1); if (e.key === "ArrowLeft") go(index - 1); }}>
        <div ref={frame} className="relative aspect-[4/5] overflow-hidden bg-cream">
          <motion.div className="flex h-full cursor-grab active:cursor-grabbing" style={{ x }}
            drag={n > 1 ? "x" : false} dragConstraints={{ left: -(n - 1) * width, right: 0 }} dragElastic={0.14} dragMomentum={false}
            onDragStart={() => setHold(true)} onDragEnd={onDragEnd}>
            {images.map((img, i) => (
              <div key={img.id} className="relative h-full w-full shrink-0 overflow-hidden" role="group" aria-roledescription="slide"
                aria-label={`${i + 1} dari ${n}`} aria-hidden={i !== index}>
                <Image src={img.url} alt={img.alt} fill draggable={false} priority={i === 0} sizes="(min-width:1024px) 55vw, 100vw"
                  className={`select-none object-cover transition-transform duration-[1.6s] ease-[var(--ease-soft)] ${i === index ? "scale-100" : "scale-[1.06]"}`} />
              </div>
            ))}
          </motion.div>
        </div>

        {n > 1 && (
          <>
            <button type="button" onClick={() => go(index - 1)} aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-ivory/85 text-cocoa opacity-0 backdrop-blur transition-opacity duration-300 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 5l-7 7 7 7" /></svg>
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center bg-ivory/85 text-cocoa opacity-0 backdrop-blur transition-opacity duration-300 focus-visible:opacity-100 group-hover:opacity-100 max-md:opacity-100">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
            </button>
            {/* Progress bars: the active one fills over the autoplay interval. */}
            <div className="absolute inset-x-4 bottom-4 flex gap-1.5" aria-hidden>
              {images.map((img, i) => (
                <span key={img.id} className="h-0.5 flex-1 overflow-hidden bg-ivory/40">
                  <span key={`${index}-${hold}`} className={`block h-full w-full origin-left bg-ivory ${i < index ? "scale-x-100" : i > index ? "scale-x-0" : hold || reduce ? "scale-x-100" : "animate-[fill_5s_linear_forwards]"}`} />
                </span>
              ))}
            </div>
          </>
        )}
        <p className="sr-only" aria-live="polite">Foto {index + 1} dari {n}</p>
      </section>
    </div>
  );
}
