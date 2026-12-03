"use client";
import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

export function ProductGallery({ images }: { images: { id: string; url: string; alt: string }[] }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  if (!current) return <div className="aspect-[4/5] bg-cream" />;
  return (
    <div className="flex min-w-0 flex-col-reverse gap-4 md:flex-row">
      {images.length > 1 && (
        <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-col md:overflow-visible md:px-0" aria-label="Foto produk">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button type="button" onClick={() => setActive(i)} aria-label={`Tampilkan foto ${i + 1}`} aria-pressed={i === active}
                className={`relative block size-20 overflow-hidden border transition-colors md:size-24 ${i === active ? "border-cocoa" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <Image src={img.url} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="relative aspect-[4/5] min-w-0 flex-1 overflow-hidden bg-cream">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={current.id} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <Image src={current.url} alt={current.alt} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
