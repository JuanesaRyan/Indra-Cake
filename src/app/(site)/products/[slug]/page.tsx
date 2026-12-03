import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, getSettings, priceRange } from "@/lib/data";
import { todayInJakarta } from "@/lib/po";
import { siteUrl } from "@/lib/site";
import { Paragraphs } from "@/components/site/Paragraphs";
import { ProductGallery } from "@/components/site/ProductGallery";
import { OrderForm } from "@/components/site/OrderForm";
import { SplitText } from "@/components/site/SplitText";
import { formatRupiah } from "@/lib/po";

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return {};
  return {
    title: p.name, description: p.shortDescription, alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription, images: p.images[0] ? [p.images[0].url] : undefined },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const [p, s] = await Promise.all([getProduct((await params).slug), getSettings()]);
  if (!p) notFound();
  const { min, max } = priceRange(p);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.shortDescription,
    image: p.images.map((i) => (i.url.startsWith("http") ? i.url : siteUrl + i.url)), category: p.category.name, brand: { "@type": "Brand", name: "Indra Cake" },
    offers: { "@type": "AggregateOffer", priceCurrency: "IDR", lowPrice: min, highPrice: max, availability: p.isAvailable ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock" },
  };

  return (
    <article className="container-x pb-24 pt-6 md:pb-32">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-umber">
        <Link className="link-under" href="/collections">Koleksi</Link> / <Link className="link-under" href={`/collections?category=${p.category.slug}`}>{p.category.name}</Link>
      </nav>
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-7"><ProductGallery images={p.images} /></div>
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SplitText as="h1" onLoad delay={0.2} text={p.name} className="text-5xl leading-[1] md:text-6xl" />
            <p className="mt-6 font-display text-4xl tabular-nums md:text-5xl">
              {min === max ? <span className="whitespace-nowrap">{formatRupiah(min)}</span> : <><span className="whitespace-nowrap">{formatRupiah(min)}</span><span className="text-umber"> – </span><span className="whitespace-nowrap">{formatRupiah(max)}</span></>}
            </p>
            <p className="mt-4 text-lg text-umber">{p.shortDescription}</p>
            <Paragraphs text={p.description} className="mt-8 text-base text-cocoa/85" />
            <div className="mt-10 border-t border-line pt-8">
              {p.isAvailable ? (
                <OrderForm
                  product={{ name: p.name, basePrice: p.basePrice, variants: p.variants.map((v) => ({ id: v.id, name: v.name, isRequired: v.isRequired, options: v.options.filter((o) => o.isAvailable).map((o) => ({ id: o.id, label: o.label, priceAdjustment: o.priceAdjustment })) })) }}
                  whatsappNumber={s.whatsappNumber}
                  window={{ minLeadDays: s.poMinLeadDays, maxLeadDays: s.poMaxLeadDays }}
                  recommendedDays={s.poRecommendedDays}
                  today={todayInJakarta()}
                />
              ) : (
                <p className="bg-cream p-5 text-sm">Produk ini sedang tidak tersedia untuk pre-order. Hubungi kami melalui WhatsApp untuk jadwal berikutnya.</p>
              )}
            </div>
            <dl className="mt-10 space-y-5 border-t border-line pt-8 text-sm leading-relaxed">
              {p.preOrderNote && <div><dt className="font-semibold">Pre-order</dt><dd className="mt-1 text-cocoa/80">{p.preOrderNote}</dd></div>}
              <div><dt className="font-semibold">DP &amp; pembayaran</dt><dd className="mt-1 text-cocoa/80">{s.dpPolicy} {s.paymentInstructions}</dd></div>
              <div><dt className="font-semibold">Pengambilan &amp; pengiriman</dt><dd className="mt-1 text-cocoa/80">{s.deliveryInfo}</dd></div>
            </dl>
          </div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </article>
  );
}
