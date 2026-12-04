import Image from "next/image";
import Link from "next/link";
import { db } from "@/backend/lib/db";
import { priceRange } from "@/backend/lib/data";
import { formatRupiah } from "@/backend/lib/po";
import { FEATURE_TAG } from "@/backend/lib/labels";
import { PageHead } from "@/frontend/components/admin/PageHead";

export const metadata = { title: "Produk" };

export default async function ProductsPage() {
  const products = await db.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: { category: true, images: { take: 1, orderBy: { sortOrder: "asc" } }, variants: { include: { options: true } } },
  });
  return (
    <>
      <PageHead title="Produk" lead="Urutan tampil mengikuti angka urutan (kecil tampil lebih dulu)." action={<Link href="/admin/products/new" className="btn btn-dark">Tambah produk</Link>} />
      <ul className="divide-y divide-line border border-line bg-ivory">
        {products.map((p) => {
          const { min, max } = priceRange(p);
          return (
            <li key={p.id}>
              <Link href={`/admin/products/${p.id}`} className="flex items-center gap-4 p-4 hover:bg-cream/50">
                <span className="relative size-16 shrink-0 overflow-hidden bg-cream">{p.images[0] && <Image src={p.images[0].url} alt="" fill sizes="64px" className="object-cover" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="font-semibold">{p.name}</span>
                  <span className="block text-xs text-umber">{p.category.name} · urutan {p.sortOrder}{p.featureTag ? ` · ${FEATURE_TAG[p.featureTag]}` : ""}</span>
                </span>
                <span className="hidden text-sm tabular-nums sm:block">{min === max ? formatRupiah(min) : `${formatRupiah(min)} – ${formatRupiah(max)}`}</span>
                <span className="flex flex-col items-end gap-1 text-xs">
                  {!p.isActive && <span className="bg-cocoa px-2 py-0.5 text-ivory">Disembunyikan</span>}
                  {!p.isAvailable && <span className="border border-cocoa px-2 py-0.5">Tidak tersedia</span>}
                  {p.isFeatured && <span className="bg-cream px-2 py-0.5">Unggulan</span>}
                </span>
              </Link>
            </li>
          );
        })}
        {!products.length && <li className="p-10 text-center text-umber">Belum ada produk.</li>}
      </ul>
    </>
  );
}
