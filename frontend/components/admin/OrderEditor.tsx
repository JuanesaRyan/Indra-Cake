"use client";
import { useMemo, useState } from "react";
import { ActionForm } from "./ActionForm";
import { Card } from "./fields";
import type { ActionState } from "@/backend/lib/admin-action";
import type { ProductOption } from "@/backend/lib/productOptions";
import { formatRupiah } from "@/backend/lib/po";
import { FULFILLMENT, ORDER_STATUS, PAYMENT_STATUS, remainingBalance } from "@/backend/lib/labels";

type Item = { productId: string | null; productName: string; variantSummary: string | null; unitPrice: number; quantity: number };
type Order = {
  id: string; customerName: string; customerWhatsapp: string; fulfillmentDate: string; fulfillmentMethod: string; deliveryAddress: string | null;
  totalAmount: number; dpAmount: number; dpReceived: boolean; paymentStatus: string; status: string; customerNotes: string | null; internalNotes: string | null; items: Item[];
};
type Props = { products: ProductOption[]; action: (p: ActionState, fd: FormData) => Promise<ActionState>; order?: Order };

const blank: Item = { productId: null, productName: "", variantSummary: null, unitPrice: 0, quantity: 1 };

export function OrderEditor({ products, action, order }: Props) {
  const [items, setItems] = useState<Item[]>(order?.items.length ? order.items : [blank]);
  const itemsTotal = items.reduce((n, i) => n + i.unitPrice * i.quantity, 0);
  const [adjustment, setAdjustment] = useState(order ? order.totalAmount - itemsTotal : 0);
  const [f, setF] = useState({
    customerName: order?.customerName ?? "", customerWhatsapp: order?.customerWhatsapp ?? "", fulfillmentDate: order?.fulfillmentDate ?? "",
    fulfillmentMethod: order?.fulfillmentMethod ?? "PICKUP", deliveryAddress: order?.deliveryAddress ?? "", dpAmount: order?.dpAmount ?? 0,
    dpReceived: order?.dpReceived ?? false, paymentStatus: order?.paymentStatus ?? "UNPAID", status: order?.status ?? "PENDING_CONFIRMATION",
    customerNotes: order?.customerNotes ?? "", internalNotes: order?.internalNotes ?? "",
  });
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const total = Math.max(0, itemsTotal + adjustment);

  const payload = useMemo(() => JSON.stringify({
    ...f, deliveryAddress: f.deliveryAddress || null, customerNotes: f.customerNotes || null, internalNotes: f.internalNotes || null,
    totalAmount: total, items: items.map((i) => ({ ...i, variantSummary: i.variantSummary || null })),
  }), [f, items, total]);

  const updateItem = (idx: number, patch: Partial<Item>) => setItems((list) => list.map((it, i) => (i === idx ? { ...it, ...patch } : it)));

  return (
    <ActionForm action={action} submitLabel={order ? "Simpan perubahan" : "Simpan PO"}>
      <input type="hidden" name="payload" value={payload} />
      {order && <input type="hidden" name="id" value={order.id} />}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Pelanggan">
            <div className="grid gap-5 sm:grid-cols-2">
              <L label="Nama pelanggan"><input className="field" required value={f.customerName} onChange={(e) => set("customerName", e.target.value)} /></L>
              <L label="Nomor WhatsApp"><input className="field" required inputMode="tel" placeholder="0812…" value={f.customerWhatsapp} onChange={(e) => set("customerWhatsapp", e.target.value)} /></L>
              <L label="Tanggal ambil / kirim"><input type="date" className="field" required value={f.fulfillmentDate} onChange={(e) => set("fulfillmentDate", e.target.value)} /></L>
              <L label="Metode"><select className="field" value={f.fulfillmentMethod} onChange={(e) => set("fulfillmentMethod", e.target.value)}>{Object.entries(FULFILLMENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
              {f.fulfillmentMethod === "DELIVERY" && <L label="Alamat pengiriman" className="sm:col-span-2"><textarea className="field" rows={2} value={f.deliveryAddress} onChange={(e) => set("deliveryAddress", e.target.value)} /></L>}
            </div>
          </Card>

          <Card title="Produk" action={<button type="button" className="text-sm font-semibold link-under" onClick={() => setItems((l) => [...l, blank])}>Tambah produk</button>}>
            <div className="space-y-6">
              {items.map((it, idx) => <ItemRow key={idx} item={it} products={products} onChange={(p) => updateItem(idx, p)}
                onRemove={items.length > 1 ? () => setItems((l) => l.filter((_, i) => i !== idx)) : undefined} />)}
            </div>
          </Card>

          <Card title="Catatan">
            <div className="grid gap-5 sm:grid-cols-2">
              <L label="Catatan pelanggan"><textarea className="field" rows={3} value={f.customerNotes} onChange={(e) => set("customerNotes", e.target.value)} /></L>
              <L label="Catatan internal (tidak terlihat pelanggan)"><textarea className="field" rows={3} value={f.internalNotes} onChange={(e) => set("internalNotes", e.target.value)} /></L>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Pembayaran & status">
            <div className="space-y-5">
              <p className="flex justify-between text-sm"><span className="text-umber">Subtotal produk</span><span className="tabular-nums">{formatRupiah(itemsTotal)}</span></p>
              <L label="Ongkir / penyesuaian (boleh minus untuk diskon)"><input type="number" className="field" value={adjustment} onChange={(e) => setAdjustment(Math.trunc(Number(e.target.value)) || 0)} /></L>
              <p className="flex items-end justify-between border-t border-line pt-4"><span className="text-sm text-umber">Total</span><span className="font-display text-3xl tabular-nums">{formatRupiah(total)}</span></p>
              <L label="Nominal DP"><input type="number" min={0} className="field" value={f.dpAmount} onChange={(e) => set("dpAmount", Math.max(0, Math.trunc(Number(e.target.value)) || 0))} /></L>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-cocoa" checked={f.dpReceived} onChange={(e) => { const on = e.target.checked; setF((s) => ({ ...s, dpReceived: on, paymentStatus: on && s.paymentStatus === "UNPAID" ? "DP_PAID" : !on && s.paymentStatus === "DP_PAID" ? "UNPAID" : s.paymentStatus })); }} /> DP sudah diterima</label>
              <L label="Status pembayaran"><select className="field" value={f.paymentStatus} onChange={(e) => set("paymentStatus", e.target.value)}>{Object.entries(PAYMENT_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
              <p className="flex justify-between text-sm"><span className="text-umber">Sisa tagihan</span><span className="font-semibold tabular-nums">{formatRupiah(remainingBalance({ totalAmount: total, dpAmount: f.dpAmount, dpReceived: f.dpReceived, paymentStatus: f.paymentStatus }))}</span></p>
              <L label="Status pesanan"><select className="field" value={f.status} onChange={(e) => set("status", e.target.value)}>{Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></L>
            </div>
          </Card>
        </div>
      </div>
    </ActionForm>
  );
}

function ItemRow({ item, products, onChange, onRemove }: { item: Item; products: ProductOption[]; onChange: (p: Partial<Item>) => void; onRemove?: () => void }) {
  const product = products.find((p) => p.id === item.productId);
  const [picks, setPicks] = useState<Record<string, string>>({});

  function recompute(p: ProductOption | undefined, nextPicks: Record<string, string>) {
    if (!p) return;
    const chosen = p.variants.map((v) => v.options.find((o) => o.id === nextPicks[v.id]) ?? v.options[0]).filter(Boolean);
    onChange({
      productId: p.id, productName: p.name,
      unitPrice: p.basePrice + chosen.reduce((n, o) => n + o!.priceAdjustment, 0),
      variantSummary: chosen.map((o, i) => `${p.variants[i].name}: ${o!.label}`).join(", ") || null,
    });
  }

  return (
    <div className="grid gap-4 border-b border-line pb-6 sm:grid-cols-6">
      <L label="Produk" className="sm:col-span-3">
        <select className="field" value={item.productId ?? ""} onChange={(e) => { const p = products.find((x) => x.id === e.target.value); setPicks({}); if (p) recompute(p, {}); else onChange({ productId: null }); }}>
          <option value="">Lainnya (ketik manual)</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </L>
      <L label="Nama di catatan" className="sm:col-span-3"><input className="field" value={item.productName} onChange={(e) => onChange({ productName: e.target.value })} required /></L>
      {product?.variants.map((v) => (
        <L key={v.id} label={v.name} className="sm:col-span-3">
          <select className="field" value={picks[v.id] ?? ""} onChange={(e) => { const n = { ...picks, [v.id]: e.target.value }; setPicks(n); recompute(product, n); }}>
            <option value="" disabled>Pilih {v.name.toLowerCase()}</option>
            {v.options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </L>
      ))}
      <L label="Variasi (tersimpan)" className="sm:col-span-6"><input className="field" value={item.variantSummary ?? ""} onChange={(e) => onChange({ variantSummary: e.target.value })} placeholder="Contoh: Kemasan: Toples 750 gr" /></L>
      <L label="Harga satuan" className="sm:col-span-2"><input type="number" min={0} className="field" value={item.unitPrice} onChange={(e) => onChange({ unitPrice: Math.max(0, Math.trunc(Number(e.target.value)) || 0) })} /></L>
      <L label="Jumlah" className="sm:col-span-2"><input type="number" min={1} className="field" value={item.quantity} onChange={(e) => onChange({ quantity: Math.max(1, Math.trunc(Number(e.target.value)) || 1) })} /></L>
      <div className="flex items-end justify-between gap-2 sm:col-span-2">
        <span className="pb-3 text-sm tabular-nums">{formatRupiah(item.unitPrice * item.quantity)}</span>
        {onRemove && <button type="button" onClick={onRemove} className="pb-3 text-sm text-red-800">Hapus</button>}
      </div>
    </div>
  );
}

function L({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}</label>;
}
