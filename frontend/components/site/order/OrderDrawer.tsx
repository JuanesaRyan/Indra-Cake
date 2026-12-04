"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { addDays, buildOrderListMessage, formatDateId, orderTotal, strikePrice, validatePoDate, whatsappLink, type PoWindow } from "@/backend/lib/po";
import { EASE_OUT_EXPO } from "../motion";
import { Price } from "../Price";
import { orderList, useOrderList } from "./useOrderList";

type Props = { strikePercent: number; whatsappNumber: string; window: PoWindow; recommendedDays: number; today: string };

/** Side panel listing every product picked; date, delivery and notes apply to the whole order. */
export function OrderDrawer({ strikePercent, whatsappNumber, window: poWindow, recommendedDays, today }: Props) {
  const { items, open } = useOrderList();
  const reduce = useReducedMotion();
  const [date, setDate] = useState("");
  const [fulfillment, setFulfillment] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [notes, setNotes] = useState("");
  const [touched, setTouched] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") orderList.setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const dateError = date || touched ? validatePoDate(date, poWindow, today) : null;
  const minDate = addDays(today, poWindow.minLeadDays);
  const total = orderTotal(items);

  function send() {
    setTouched(true);
    if (!items.length || validatePoDate(date, poWindow, today)) return;
    const msg = buildOrderListMessage({ items, date, fulfillment, notes });
    window.open(whatsappLink(whatsappNumber, msg), "_blank", "noopener,noreferrer");
  }

  const fade = reduce ? { duration: 0 } : { duration: 0.4 };
  const slide = reduce ? { duration: 0 } : { duration: 0.6, ease: EASE_OUT_EXPO };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Daftar pesanan">
          <motion.button type="button" aria-label="Tutup daftar pesanan" className="absolute inset-0 bg-cocoa/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={fade} onClick={() => orderList.setOpen(false)} />
          <motion.aside data-lenis-prevent
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-[-24px_0_48px_-24px_rgba(73,57,45,.35)]"
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={slide}>
            <header className="flex items-center justify-between border-b border-line px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <h2 className="font-display text-3xl">Daftar pesanan{items.length ? ` (${items.length})` : ""}</h2>
              <button ref={closeRef} type="button" onClick={() => orderList.setOpen(false)} aria-label="Tutup" className="grid size-11 place-items-center">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
              </button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5">
              {!items.length ? (
                <div className="py-16 text-center">
                  <p className="font-display text-2xl">Daftar pesanan masih kosong.</p>
                  <p className="mt-2 text-sm text-umber">Pilih produk dan tekan &ldquo;Tambah ke daftar pesanan&rdquo;.</p>
                  <Link href="/collections" onClick={() => orderList.setOpen(false)} className="btn btn-dark mt-8">Lihat koleksi</Link>
                </div>
              ) : (
                <>
                  <ul className="divide-y divide-line">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-5">
                        <div className="relative size-20 shrink-0 overflow-hidden bg-cream">
                          {item.image && <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xl leading-tight">{item.productName}</p>
                          {!!item.selections.length && <p className="mt-0.5 text-sm text-umber">{item.selections.map((s) => s.option).join(" · ")}</p>}
                          {item.note && <p className="mt-0.5 text-xs text-umber">Catatan: {item.note}</p>}
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center border border-line">
                              <button type="button" className="grid size-9 place-items-center" aria-label={`Kurangi ${item.productName}`} onClick={() => orderList.setQuantity(item.key, item.quantity - 1)} disabled={item.quantity <= 1}>−</button>
                              <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">{item.quantity}</span>
                              <button type="button" className="grid size-9 place-items-center" aria-label={`Tambah ${item.productName}`} onClick={() => orderList.setQuantity(item.key, item.quantity + 1)}>+</button>
                            </div>
                            <Price value={item.unitPrice} quantity={item.quantity} strikePercent={strikePercent} className="justify-end text-sm font-semibold [&_s]:text-[0.85em]" />
                          </div>
                          <button type="button" onClick={() => orderList.remove(item.key)} className="hit mt-2 text-xs text-red-800 underline-offset-4 hover:underline">Hapus</button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="space-y-6 border-t border-line py-6">
                    <div>
                      <label className="label" htmlFor="order-date">Tanggal diambil / dikirim</label>
                      <input id="order-date" type="date" className="field" min={minDate} max={addDays(today, poWindow.maxLeadDays)} value={date}
                        onChange={(e) => setDate(e.target.value)} aria-invalid={!!dateError} aria-describedby="order-date-help" />
                      <p id="order-date-help" role={dateError ? "alert" : undefined} className={`mt-2 text-sm ${dateError ? "text-red-800" : "text-umber"}`}>
                        {dateError ?? (date ? formatDateId(date) : `Paling cepat ${formatDateId(minDate)}. Disarankan H-${recommendedDays}.`)}
                      </p>
                    </div>
                    <fieldset>
                      <legend className="label">Pengambilan</legend>
                      <div className="mt-2 flex gap-2">
                        {(["PICKUP", "DELIVERY"] as const).map((v) => (
                          <label key={v} className={`cursor-pointer border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-crust ${fulfillment === v ? "border-cocoa bg-cocoa text-ivory" : "border-line hover:border-cocoa"}`}>
                            <input type="radio" name="order-fulfillment" className="sr-only" checked={fulfillment === v} onChange={() => setFulfillment(v)} />
                            {v === "PICKUP" ? "Ambil sendiri" : "Dikirim"}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div>
                      <label className="label" htmlFor="order-notes">Catatan (opsional)</label>
                      <textarea id="order-notes" rows={2} maxLength={500} className="field resize-none" value={notes} onChange={(e) => setNotes(e.target.value)}
                        placeholder="Alamat pengiriman, jam pengambilan, dan lainnya" />
                    </div>
                  </div>
                </>
              )}
            </div>

            {!!items.length && (
              <footer className="ios-toolbar-pad border-t border-line bg-ivory px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                <div className="flex items-end justify-between gap-4">
                  <span className="text-sm text-umber">Estimasi total</span>
                  <span aria-live="polite"><Price value={total} strikePercent={strikePercent} strike={strikePercent ? items.reduce((n, i) => n + (strikePrice(i.unitPrice, strikePercent) ?? i.unitPrice) * i.quantity, 0) : null} className="justify-end font-display text-4xl" /></span>
                </div>
                <button type="button" onClick={send} className="btn btn-dark mt-4 w-full">Kirim pesanan via WhatsApp</button>
                <div className="mt-3 flex items-start justify-between gap-4">
                  <p className="text-xs leading-relaxed text-umber">Pesanan terkonfirmasi setelah kami membalas di WhatsApp dan DP diterima.</p>
                  <button type="button" onClick={() => { if (confirm("Kosongkan daftar pesanan?")) orderList.clear(); }} className="hit shrink-0 text-xs underline-offset-4 hover:underline">Kosongkan</button>
                </div>
              </footer>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

/** Header button showing how many products are in the list. */
export function OrderListButton() {
  const { items } = useOrderList();
  const count = items.reduce((n, i) => n + i.quantity, 0);
  return (
    <button type="button" onClick={() => orderList.setOpen(true)} aria-label={`Daftar pesanan, ${count} item`}
      className="relative grid size-11 place-items-center">
      <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
        <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      {count > 0 && (
        <span className="absolute right-0.5 top-0.5 grid min-w-5 place-items-center rounded-full bg-cocoa px-1 text-[0.6875rem] font-semibold leading-5 text-ivory tabular-nums">{count}</span>
      )}
    </button>
  );
}
