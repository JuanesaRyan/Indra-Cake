import type { Metadata } from "next";
import Link from "next/link";
import { getCategories, getProducts, getSettings } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { ProductCard } from "@/frontend/components/site/ProductCard";

export const metadata: Metadata = {
  title: "Koleksi",
  description: "Lapis legit, nastar, kue salju, dan kue khas Bangka Belitung. Lihat ukuran dan harga, lalu pre-order melalui WhatsApp.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : undefined;
  const [categories, products, settings] = await Promise.all([getCategories(), getProducts({ category, q }), getSettings()]);
  const active = categories.find((c) => c.slug === category);

  const href = (slug?: string) => {
    const p = new URLSearchParams();
    if (slug) p.set("category", slug);
    if (q) p.set("q", q);
    const s = p.toString();
    return s ? `/collections?${s}` : "/collections";
  };

  return (
    <>
      <PageIntro title={active ? active.name : "Koleksi"} lead={active?.description ?? "Semua kue dibuat berdasarkan pre-order. Pilih produk untuk melihat ukuran, harga, dan tanggal yang tersedia."} />
      <div className="container-x">
        <div className="flex flex-col gap-6 border-b border-line pb-6 lg:flex-row lg:items-end lg:justify-between">
          <nav aria-label="Filter kategori" className="-mx-5 overflow-x-auto px-5">
            <ul className="flex gap-2 whitespace-nowrap text-sm">
              <li><Link href={href()} aria-current={!category ? "page" : undefined} className={`inline-block border px-4 py-2 transition-colors ${!category ? "border-cocoa bg-cocoa text-ivory" : "border-line hover:border-cocoa"}`}>Semua</Link></li>
              {categories.map((c) => (
                <li key={c.id}><Link href={href(c.slug)} aria-current={category === c.slug ? "page" : undefined}
                  className={`inline-block border px-4 py-2 transition-colors ${category === c.slug ? "border-cocoa bg-cocoa text-ivory" : "border-line hover:border-cocoa"}`}>{c.name}</Link></li>
              ))}
            </ul>
          </nav>
          <form role="search" action="/collections" className="flex w-full max-w-sm items-end gap-3">
            {category && <input type="hidden" name="category" value={category} />}
            <label className="flex-1"><span className="sr-only">Cari produk</span>
              <input name="q" defaultValue={q} placeholder="Cari produk" className="field" type="search" />
            </label>
            <button className="btn btn-line !min-h-11 !px-5">Cari</button>
          </form>
        </div>
        {products.length ? (
          <div className="grid gap-x-8 gap-y-16 py-14 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => <ProductCard key={p.id} product={p} strikePercent={settings.strikePercent} priority={i < 3} />)}
          </div>
        ) : (
          <div className="py-24 text-center">
            <p className="font-display text-3xl">{q ? `Tidak ada produk untuk “${q}”.` : "Produk untuk kategori ini segera hadir."}</p>
            <p className="mt-3 text-umber">Tanyakan langsung ketersediaannya melalui WhatsApp, atau lihat kategori lain.</p>
            <Link href="/collections" className="btn btn-line mt-8">Lihat semua produk</Link>
          </div>
        )}
      </div>
    </>
  );
}
