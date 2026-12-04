"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Img = { id: string; url: string; alt: string; caption: string | null };

export function GalleryGrid({ images }: { images: Img[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + images.length) % images.length)), [images.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, close, step]);

  return (
    <>
      <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {images.map((img, i) => (
          <li key={img.id} className="mb-5 break-inside-avoid">
            <button type="button" onClick={() => setOpen(i)} className="group block w-full text-left" aria-label={`Perbesar: ${img.alt}`}>
              <span className={`relative block overflow-hidden bg-cream ${["aspect-[4/5]", "aspect-square", "aspect-[3/4]"][i % 3]}`}>
                <Image src={img.url} alt={img.alt} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
              </span>
              {img.caption && <span className="mt-3 block text-sm text-umber">{img.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {open !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={images[open].alt} className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/95 p-4"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
            <div className="relative h-[80vh] w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
              <Image src={images[open].url} alt={images[open].alt} fill sizes="90vw" className="object-contain" />
            </div>
            <button autoFocus onClick={close} className="absolute right-4 top-4 px-3 py-2 text-ivory">Tutup</button>
            <button onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-2 top-1/2 px-3 py-2 text-ivory md:left-6" aria-label="Foto sebelumnya">Sebelumnya</button>
            <button onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-2 top-1/2 px-3 py-2 text-ivory md:right-6" aria-label="Foto berikutnya">Berikutnya</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
