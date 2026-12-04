"use client";
import { useMemo, useState } from "react";
import { ActionForm } from "./ActionForm";
import { Card } from "./fields";
import type { ActionState } from "@/backend/lib/admin-action";
import { FEATURE_TAG, VARIANT_TYPE } from "@/backend/lib/labels";
import { formatRupiah } from "@/backend/lib/po";

type Opt = { label: string; priceAdjustment: number; isAvailable: boolean };
type Var = { name: string; type: string; isRequired: boolean; options: Opt[] };
type Img = { url: string; alt: string };
type Product = {
  id: string; name: string; slug: string; shortDescription: string; description: string; basePrice: number; categoryId: string;
  isAvailable: boolean; isActive: boolean; isFeatured: boolean; featureTag: string | null; preOrderNote: string | null; sortOrder: number;
  images: Img[]; variants: Var[];
};
type Props = { categories: { id: string; name: string }[]; action: (p: ActionState, fd: FormData) => Promise<ActionState>; product?: Product };

export function ProductEditor({ categories, action, product }: Props) {
  const [f, setF] = useState({
    name: product?.name ?? "", slug: product?.slug ?? "", shortDescription: product?.shortDescription ?? "", description: product?.description ?? "",
    basePrice: product?.basePrice ?? 0, categoryId: product?.categoryId ?? categories[0]?.id ?? "", isAvailable: product?.isAvailable ?? true,
    isActive: product?.isActive ?? true, isFeatured: product?.isFeatured ?? false, featureTag: product?.featureTag ?? "", preOrderNote: product?.preOrderNote ?? "",
    sortOrder: product?.sortOrder ?? 0,
  });
  const [variants, setVariants] = useState<Var[]>(product?.variants.map(({ name, type, isRequired, options }) => ({ name, type, isRequired, options: options.map(({ label, priceAdjustment, isAvailable }) => ({ label, priceAdjustment, isAvailable })) })) ?? []);
  const [images, setImages] = useState<Img[]>(product?.images.map(({ url, alt }) => ({ url, alt })) ?? []);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));

  const payload = useMemo(() => JSON.stringify({ ...f, featureTag: f.featureTag || null, preOrderNote: f.preOrderNote || null, variants, images }), [f, variants, images]);
  const updVar = (i: number, p: Partial<Var>) => setVariants((l) => l.map((v, j) => (j === i ? { ...v, ...p } : v)));
  const updOpt = (vi: number, oi: number, p: Partial<Opt>) => updVar(vi, { options: variants[vi].options.map((o, j) => (j === oi ? { ...o, ...p } : o)) });
  const move = <T,>(list: T[], i: number, d: number) => { const n = [...list]; const j = i + d; if (j < 0 || j >= n.length) return n; [n[i], n[j]] = [n[j], n[i]]; return n; };

  return (
    <ActionForm action={action} submitLabel={product ? "Simpan perubahan" : "Simpan produk"}>
      <input type="hidden" name="payload" value={payload} />
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Informasi produk">
            <div className="grid gap-5 sm:grid-cols-2">
              <L label="Nama produk"><input className="field" required value={f.name} onChange={(e) => set("name", e.target.value)} /></L>
              <L label="Slug URL (kosongkan untuk otomatis)"><input className="field" value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="kue-nastar" /></L>
              <L label="Deskripsi singkat (kartu produk)" className="sm:col-span-2"><input className="field" required maxLength={200} value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} /></L>
              <L label="Deskripsi lengkap (baris kosong = paragraf baru)" className="sm:col-span-2"><textarea className="field" rows={6} required value={f.description} onChange={(e) => set("description", e.target.value)} /></L>
              <L label="Catatan pre-order" className="sm:col-span-2"><input className="field" value={f.preOrderNote} onChange={(e) => set("preOrderNote", e.target.value)} /></L>
            </div>
          </Card>

          <Card title="Variasi & harga" action={<button type="button" className="text-sm font-semibold link-under" onClick={() => setVariants((l) => [...l, { name: "Ukuran", type: "SIZE", isRequired: true, options: [{ label: "", priceAdjustment: 0, isAvailable: true }] }])}>Tambah variasi</button>}>
            <p className="mb-5 text-sm text-umber">Harga akhir = harga dasar + selisih opsi yang dipilih. Contoh: harga dasar Rp 50.000, opsi 750 gr +75.000 → Rp 125.000.</p>
            <L label="Harga dasar (Rp)" className="max-w-xs"><input type="number" min={0} className="field" value={f.basePrice} onChange={(e) => set("basePrice", Math.max(0, Math.trunc(Number(e.target.value)) || 0))} /></L>
            <div className="mt-6 space-y-6">
              {variants.map((v, vi) => (
                <fieldset key={vi} className="border border-line p-4">
                  <legend className="px-1 text-sm font-semibold">Variasi {vi + 1}</legend>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <L label="Nama tampil"><input className="field" value={v.name} onChange={(e) => updVar(vi, { name: e.target.value })} /></L>
                    <L label="Jenis"><select className="field" value={v.type} onChange={(e) => updVar(vi, { type: e.target.value })}>{Object.entries(VARIANT_TYPE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
                    <label className="flex items-end gap-2 pb-3 text-sm"><input type="checkbox" className="size-4 accent-cocoa" checked={v.isRequired} onChange={(e) => updVar(vi, { isRequired: e.target.checked })} /> Wajib dipilih</label>
                  </div>
                  <div className="mt-4 space-y-3">
                    {v.options.map((o, oi) => (
                      <div key={oi} className="grid grid-cols-[1fr_8rem_auto_auto] items-end gap-3">
                        <L label="Opsi"><input className="field" value={o.label} onChange={(e) => updOpt(vi, oi, { label: e.target.value })} placeholder="Toples 300 gr" /></L>
                        <L label="Selisih harga"><input type="number" className="field" value={o.priceAdjustment} onChange={(e) => updOpt(vi, oi, { priceAdjustment: Math.trunc(Number(e.target.value)) || 0 })} /></L>
                        <label className="flex items-center gap-1 pb-3 text-xs"><input type="checkbox" className="accent-cocoa" checked={o.isAvailable} onChange={(e) => updOpt(vi, oi, { isAvailable: e.target.checked })} /> Ada</label>
                        <button type="button" className="pb-3 text-xs text-red-800" onClick={() => updVar(vi, { options: v.options.filter((_, j) => j !== oi) })} disabled={v.options.length === 1}>Hapus</button>
                        <span className="col-span-4 -mt-2 text-xs text-umber">Harga jadi {formatRupiah(f.basePrice + o.priceAdjustment)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-5 text-sm">
                    <button type="button" className="link-under" onClick={() => updVar(vi, { options: [...v.options, { label: "", priceAdjustment: 0, isAvailable: true }] })}>Tambah opsi</button>
                    <button type="button" className="link-under" onClick={() => setVariants((l) => move(l, vi, -1))}>Naikkan</button>
                    <button type="button" className="text-red-800" onClick={() => setVariants((l) => l.filter((_, j) => j !== vi))}>Hapus variasi</button>
                  </div>
                </fieldset>
              ))}
            </div>
          </Card>

          <Card title="Foto produk">
            <ul className="grid gap-4 sm:grid-cols-3">
              {images.map((img, i) => (
                <li key={img.url + i} className="border border-line p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="" className="aspect-[4/5] w-full object-cover" />
                  <input className="field" value={img.alt} placeholder="Teks alternatif" onChange={(e) => setImages((l) => l.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))} />
                  <div className="mt-2 flex justify-between text-xs">
                    <button type="button" onClick={() => setImages((l) => move(l, i, -1))} disabled={i === 0}>{i === 0 ? "Foto utama" : "Jadikan lebih awal"}</button>
                    <button type="button" className="text-red-800" onClick={() => setImages((l) => l.filter((_, j) => j !== i))}>Hapus</button>
                  </div>
                </li>
              ))}
            </ul>
            <label className="mt-5 block"><span className="label">Unggah foto baru (JPG/PNG/WEBP, maks 4 MB, bisa lebih dari satu)</span>
              <input type="file" name="newImages" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="text-sm file:mr-3 file:border file:border-cocoa file:bg-transparent file:px-3 file:py-1.5" />
            </label>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Tampilan">
            <div className="space-y-5">
              <L label="Kategori"><select className="field" value={f.categoryId} onChange={(e) => set("categoryId", e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></L>
              <Check label="Tampil di situs" checked={f.isActive} onChange={(v) => set("isActive", v)} />
              <Check label="Tersedia untuk pre-order" checked={f.isAvailable} onChange={(v) => set("isAvailable", v)} />
              <Check label="Tampilkan di beranda (unggulan)" checked={f.isFeatured} onChange={(v) => set("isFeatured", v)} />
              <L label="Label"><select className="field" value={f.featureTag} onChange={(e) => set("featureTag", e.target.value)}><option value="">Tanpa label</option>{Object.entries(FEATURE_TAG).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></L>
              <L label="Urutan tampil"><input type="number" className="field" value={f.sortOrder} onChange={(e) => set("sortOrder", Math.trunc(Number(e.target.value)) || 0)} /></L>
            </div>
          </Card>
        </div>
      </div>
    </ActionForm>
  );
}

function L({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}</label>;
}
function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-cocoa" checked={checked} onChange={(e) => onChange(e.target.checked)} />{label}</label>;
}
