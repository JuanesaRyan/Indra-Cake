"use client";
import { useMemo, useState } from "react";
import { formatRupiah, strikePrice } from "@/backend/lib/po";
import { Price } from "./Price";
import { orderList } from "./order/useOrderList";

type Variant = { id: string; name: string; isRequired: boolean; options: { id: string; label: string; priceAdjustment: number }[] };
type Props = { strikePercent: number; product: { slug: string; name: string; image?: string; basePrice: number; variants: Variant[] } };

/** Picks size, quantity and a note for one product, then adds it to the visitor's order list. */
export function OrderForm({ product, strikePercent }: Props) {
  const variants = product.variants.filter((v) => v.options.length);
  const [picked, setPicked] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.filter((v) => v.isRequired).map((v) => [v.id, v.options[0].id])),
  );
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  const unitPrice = useMemo(() => variants.reduce((sum, v) => sum + (v.options.find((o) => o.id === picked[v.id])?.priceAdjustment ?? 0), product.basePrice), [picked, variants, product.basePrice]);
  const qtyError = !Number.isInteger(qty) || qty < 1 ? "Jumlah minimal 1." : null;

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (qtyError) return;
    const selections = variants.flatMap((v) => {
      const o = v.options.find((x) => x.id === picked[v.id]);
      return o ? [{ group: v.name, option: o.label }] : [];
    });
    orderList.add({ slug: product.slug, productName: product.name, image: product.image, selections, quantity: qty, unitPrice, note: note.trim() || undefined });
    setQty(1);
    setNote("");
  }

  return (
    <form onSubmit={add} noValidate className="space-y-8">
      {variants.map((v) => (
        <fieldset key={v.id}>
          <legend className="label">{v.name}{!v.isRequired && " (opsional)"}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {!v.isRequired && (
              <OptionChip checked={!picked[v.id]} onChange={() => setPicked((p) => { const n = { ...p }; delete n[v.id]; return n; })} name={v.id} label="Tidak perlu" />
            )}
            {v.options.map((o) => (
              <OptionChip key={o.id} name={v.id} checked={picked[v.id] === o.id} onChange={() => setPicked((p) => ({ ...p, [v.id]: o.id }))}
                label={o.label} strike={variants.length === 1 ? strikePrice(product.basePrice + o.priceAdjustment, strikePercent) : null} sub={variants.length === 1 ? formatRupiah(product.basePrice + o.priceAdjustment) : o.priceAdjustment ? `${o.priceAdjustment > 0 ? "+" : "−"}${formatRupiah(Math.abs(o.priceAdjustment))}` : undefined} />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="max-w-48">
        <label className="label" htmlFor="qty">Jumlah</label>
        <div className="flex items-center border-b border-beige">
          <button type="button" className="size-11 text-xl" aria-label="Kurangi" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
          <input id="qty" type="number" inputMode="numeric" min={1} value={qty} onChange={(e) => setQty(Math.floor(Number(e.target.value)) || 0)}
            className="w-full bg-transparent py-3 text-center text-base tabular-nums focus:outline-none" aria-invalid={!!qtyError} />
          <button type="button" className="size-11 text-xl" aria-label="Tambah" onClick={() => setQty((q) => q + 1)}>+</button>
        </div>
        {qtyError && <p className="mt-2 text-sm text-red-800">{qtyError}</p>}
      </div>

      <div>
        <label className="label" htmlFor="note">Permintaan khusus untuk produk ini (opsional)</label>
        <input id="note" className="field" maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Contoh: kartu ucapan, kemasan hampers" />
      </div>

      <div className="flex items-end justify-between gap-4 border-t border-line pt-6">
        <span className="text-sm text-umber">Subtotal</span>
        <Price value={unitPrice} quantity={qty > 0 ? qty : 0} strikePercent={strikePercent} className="justify-end font-display text-5xl" />
      </div>
      <button className="btn btn-dark w-full">Tambah ke daftar pesanan</button>
      <p className="text-xs leading-relaxed text-umber">Tambahkan beberapa produk, lalu kirim semuanya sekaligus melalui WhatsApp dari daftar pesanan. Tanggal dan cara pengambilan diisi di sana.</p>
    </form>
  );
}

function OptionChip({ name, label, sub, strike, checked, onChange }: { name: string; label: string; sub?: string; strike?: number | null; checked: boolean; onChange: () => void }) {
  return (
    <label className={`cursor-pointer border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-crust ${checked ? "border-cocoa bg-cocoa text-ivory" : "border-line hover:border-cocoa"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {label}{strike && <s className={`ml-2 ${checked ? "text-ivory/50" : "text-umber/70"}`}><span className="sr-only">Harga normal </span>{formatRupiah(strike)}</s>}{sub && <span className={`ml-2 ${checked ? "text-ivory/80" : "text-umber"}`}>{sub}</span>}
    </label>
  );
}
