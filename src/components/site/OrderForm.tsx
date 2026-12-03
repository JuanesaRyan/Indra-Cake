"use client";
import { useMemo, useState } from "react";
import { addDays, buildOrderMessage, formatDateId, formatRupiah, validatePoDate, whatsappLink, type PoWindow } from "@/lib/po";

type Variant = { id: string; name: string; isRequired: boolean; options: { id: string; label: string; priceAdjustment: number }[] };
type Props = { product: { name: string; basePrice: number; variants: Variant[] }; whatsappNumber: string; window: PoWindow; recommendedDays: number; today: string };

export function OrderForm({ product, whatsappNumber, window: poWindow, recommendedDays, today }: Props) {
  const variants = product.variants.filter((v) => v.options.length);
  const [picked, setPicked] = useState<Record<string, string>>(() =>
    Object.fromEntries(variants.filter((v) => v.isRequired).map((v) => [v.id, v.options[0].id])),
  );
  const [qty, setQty] = useState(1);
  const [date, setDate] = useState("");
  const [fulfillment, setFulfillment] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [notes, setNotes] = useState("");
  const [custom, setCustom] = useState("");
  const [touched, setTouched] = useState(false);

  const unitPrice = useMemo(() => variants.reduce((sum, v) => sum + (v.options.find((o) => o.id === picked[v.id])?.priceAdjustment ?? 0), product.basePrice), [picked, variants, product.basePrice]);
  const dateError = date || touched ? validatePoDate(date, poWindow, today) : null;
  const qtyError = !Number.isInteger(qty) || qty < 1 ? "Jumlah minimal 1." : null;
  const minDate = addDays(today, poWindow.minLeadDays);
  const maxDate = addDays(today, poWindow.maxLeadDays);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (validatePoDate(date, poWindow, today) || qtyError) return;
    const selections = variants.flatMap((v) => {
      const o = v.options.find((x) => x.id === picked[v.id]);
      return o ? [{ group: v.name, option: o.label }] : [];
    });
    const msg = buildOrderMessage({ productName: product.name, selections, quantity: qty, unitPrice, date, fulfillment, notes, customization: custom });
    window.open(whatsappLink(whatsappNumber, msg), "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      {variants.map((v) => (
        <fieldset key={v.id}>
          <legend className="label">{v.name}{!v.isRequired && " (opsional)"}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {!v.isRequired && (
              <OptionChip checked={!picked[v.id]} onChange={() => setPicked((p) => { const n = { ...p }; delete n[v.id]; return n; })} name={v.id} label="Tidak perlu" />
            )}
            {v.options.map((o) => (
              <OptionChip key={o.id} name={v.id} checked={picked[v.id] === o.id} onChange={() => setPicked((p) => ({ ...p, [v.id]: o.id }))}
                label={o.label} sub={variants.length === 1 ? formatRupiah(product.basePrice + o.priceAdjustment) : o.priceAdjustment ? `${o.priceAdjustment > 0 ? "+" : "−"}${formatRupiah(Math.abs(o.priceAdjustment))}` : undefined} />
            ))}
          </div>
        </fieldset>
      ))}

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="qty">Jumlah</label>
          <div className="flex items-center border-b border-beige">
            <button type="button" className="size-11 text-xl" aria-label="Kurangi" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
            <input id="qty" type="number" inputMode="numeric" min={1} value={qty} onChange={(e) => setQty(Math.floor(Number(e.target.value)) || 0)}
              className="w-full bg-transparent py-3 text-center tabular-nums focus:outline-none" aria-invalid={!!qtyError} />
            <button type="button" className="size-11 text-xl" aria-label="Tambah" onClick={() => setQty((q) => q + 1)}>+</button>
          </div>
          {qtyError && <p className="mt-2 text-sm text-red-800">{qtyError}</p>}
        </div>
        <div>
          <label className="label" htmlFor="date">Tanggal diambil / dikirim</label>
          <input id="date" type="date" className="field" min={minDate} max={maxDate} value={date} onChange={(e) => setDate(e.target.value)}
            aria-invalid={!!dateError} aria-describedby="date-help" required />
          <p id="date-help" className={`mt-2 text-sm ${dateError ? "text-red-800" : "text-umber"}`} role={dateError ? "alert" : undefined}>
            {dateError ?? (date ? formatDateId(date) : `Paling cepat ${formatDateId(minDate)}. Disarankan H-${recommendedDays}.`)}
          </p>
        </div>
      </div>

      <fieldset>
        <legend className="label">Pengambilan</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <OptionChip name="fulfillment" checked={fulfillment === "PICKUP"} onChange={() => setFulfillment("PICKUP")} label="Ambil sendiri" />
          <OptionChip name="fulfillment" checked={fulfillment === "DELIVERY"} onChange={() => setFulfillment("DELIVERY")} label="Dikirim" />
        </div>
      </fieldset>

      <div>
        <label className="label" htmlFor="custom">Permintaan khusus (opsional)</label>
        <input id="custom" className="field" maxLength={200} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder="Contoh: kartu ucapan, kemasan hampers" />
      </div>
      <div>
        <label className="label" htmlFor="notes">Catatan (opsional)</label>
        <textarea id="notes" rows={2} className="field resize-none" maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Alamat pengiriman, jam pengambilan, dan lainnya" />
      </div>

      <div className="flex items-end justify-between gap-4 border-t border-line pt-6">
        <span className="text-sm text-umber">Estimasi total</span>
        <span className="font-display text-5xl tabular-nums" aria-live="polite">{formatRupiah(unitPrice * (qty > 0 ? qty : 0))}</span>
      </div>
      <button className="btn btn-dark w-full">Pesan via WhatsApp</button>
      <p className="text-xs leading-relaxed text-umber">Tombol ini membuka WhatsApp dengan pesan yang sudah terisi. Pesanan belum terkonfirmasi sampai kami membalas dan DP diterima.</p>
    </form>
  );
}

function OptionChip({ name, label, sub, checked, onChange }: { name: string; label: string; sub?: string; checked: boolean; onChange: () => void }) {
  return (
    <label className={`cursor-pointer border px-4 py-2.5 text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-crust ${checked ? "border-cocoa bg-cocoa text-ivory" : "border-line hover:border-cocoa"}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="sr-only" />
      {label}{sub && <span className={`ml-2 ${checked ? "text-ivory/70" : "text-umber"}`}>{sub}</span>}
    </label>
  );
}
