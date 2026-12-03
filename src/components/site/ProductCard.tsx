import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/po";
import { priceRange, type ProductCardData } from "@/lib/data";

const TAG: Record<string, string> = { BEST_SELLER: "Terlaris", SIGNATURE: "Signature", SEASONAL: "Musiman", NEW_ARRIVAL: "Baru" };

export function ProductCard({ product, priority = false, sizes = "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" }: { product: ProductCardData; priority?: boolean; sizes?: string }) {
  const { min, max } = priceRange(product);
  const [img, hover] = product.images;
  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        {img && <Image src={img.url} alt={img.alt} fill sizes={sizes} priority={priority}
          className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.04]" />}
        {hover && <Image src={hover.url} alt="" fill sizes={sizes}
          className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />}
        {product.featureTag && <span className="absolute left-4 top-4 bg-ivory/90 px-3 py-1 text-xs">{TAG[product.featureTag]}</span>}
        {!product.isAvailable && <span className="absolute right-4 top-4 bg-cocoa px-3 py-1 text-xs text-ivory">Sedang tidak tersedia</span>}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl leading-tight md:text-[1.75rem]">{product.name}</h3>
          <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-umber">{product.shortDescription}</p>
        </div>
        <p className="shrink-0 pt-1.5 text-sm tabular-nums">
          {min === max ? formatRupiah(min) : <>mulai {formatRupiah(min)}</>}
        </p>
      </div>
      <span className="mt-4 inline-block text-sm font-semibold link-under">Lihat produk</span>
    </Link>
  );
}
