import Image from "next/image";
import Link from "next/link";
import { getArticles, getCategories, getGallery, getHomepage, getProducts, getSettings, getTestimonials } from "@/lib/data";
import { whatsappLink } from "@/lib/po";
import { Paragraphs } from "@/components/site/Paragraphs";
import { ProductCard } from "@/components/site/ProductCard";
import { LapisRule } from "@/components/site/LapisRule";
import { Reveal } from "@/components/site/Reveal";
import { SplitText } from "@/components/site/SplitText";
import { ImageReveal } from "@/components/site/ImageReveal";

export default async function HomePage() {
  const [home, s, categories, featured, gallery, testimonials, articles] = await Promise.all([
    getHomepage(), getSettings(), getCategories(), getProducts({ featured: true }), getGallery(), getTestimonials(), getArticles(3),
  ]);
  const wa = whatsappLink(s.whatsappNumber, "Halo Indra Cake, saya ingin melakukan pre-order.");
  // Columns follow the category count so each row fills the width: 1–4 in one row, then rows of 4 (or 3 when 4 would leave gaps).
  const n = categories.length;
  const cols = (n <= 4 ? Math.max(1, n) : n % 4 === 0 ? 4 : 3) as 1 | 2 | 3 | 4;
  const catGrid = { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 lg:grid-cols-4" }[cols];
  const catAspect = { 1: "aspect-[16/9]", 2: "aspect-[4/3]", 3: "aspect-[4/5]", 4: "aspect-[3/4]" }[cols];
  const waCustom = whatsappLink(s.whatsappNumber, "Halo Indra Cake, saya ingin menanyakan pesanan khusus.");

  return (
    <>
      {/* Hero: headline on ivory, photograph bleeding to the right edge */}
      <section className="relative -mt-18 md:-mt-20">
        <div className="grid min-h-[min(100svh,64rem)] lg:grid-cols-12">
          <div className="relative order-2 flex flex-col justify-end px-5 pb-12 pt-10 md:px-10 lg:order-1 lg:col-span-6 lg:pb-20 lg:pl-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))] lg:pt-36">
            <SplitText as="h1" onLoad delay={0.5} text={home.heroHeadline} className="text-[clamp(3.25rem,7vw,7rem)] leading-[0.95]" />
            <Reveal onLoad delay={1.2}>
              <p className="mt-8 max-w-md text-base leading-relaxed text-umber md:text-lg">{home.heroDescription}</p>
              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Link href="/collections" className="btn btn-dark">Lihat koleksi</Link>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-line">Pesan via WhatsApp</a>
              </div>
            </Reveal>
            <LapisRule layers={9} className="mt-14 max-w-56" />
          </div>
          <ImageReveal onLoad className="relative order-1 aspect-[4/5] overflow-hidden bg-cream sm:aspect-[16/11] lg:order-2 lg:col-span-6 lg:aspect-auto">
            <Image src={home.heroImageUrl} alt="Lapis legit Indra Cake" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </ImageReveal>
        </div>
      </section>

      {/* Brand introduction */}
      <section className="container-x grid gap-12 py-24 md:py-36 lg:grid-cols-12 lg:items-center">
        <Reveal className="lg:col-span-5 lg:col-start-1">
          <ImageReveal className="relative aspect-[4/5] overflow-hidden bg-cream">
            <Image src={home.introImageUrl} alt="Toples kue kering Indra Cake" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
          </ImageReveal>
        </Reveal>
        <div className="lg:col-span-6 lg:col-start-7">
          <SplitText className="text-4xl leading-[1.05] md:text-6xl" text={home.introHeading} />
          <Paragraphs text={home.introBody} className="mt-8 max-w-lg text-base text-cocoa/85 md:text-lg" />
          <Link href="/our-story" className="hit mt-10 inline-block text-sm font-semibold link-under">Baca cerita kami</Link>
        </div>
      </section>

      {/* Signature collection by category */}
      <section className="bg-cream/60 py-24 md:py-32">
        <div className="container-x">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SplitText className="max-w-xl text-4xl leading-[1.05] md:text-6xl" text="Koleksi kami" />
            <Link href="/collections" className="hit text-sm font-semibold link-under">Semua produk</Link>
          </div>
          <div className={`mt-14 grid gap-5 ${catGrid}`}>
            {categories.map((c, i) => (
              <Reveal key={c.id} delay={i * 0.08}>
                <Link href={`/collections?category=${c.slug}`} className="group block">
                  <div className={`relative overflow-hidden bg-beige ${catAspect} ${cols >= 3 && i % 2 ? "lg:mt-16" : ""}`}>
                    {c.imageUrl && <Image src={c.imageUrl} alt={c.name} fill sizes={`(min-width:1024px) ${Math.round(100 / cols)}vw, (min-width:768px) 50vw, 100vw`} className="object-cover transition-transform duration-[1.4s] ease-[var(--ease-soft)] group-hover:scale-[1.04]" />}
                  </div>
                  <h3 className="mt-5 font-display text-3xl">{c.name}</h3>
                  <p className="mt-1 text-sm text-umber">{c._count.products ? `${c._count.products} produk` : "Segera hadir"}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy */}
      <section className="relative overflow-hidden bg-cocoa text-ivory">
        <div className="grid lg:grid-cols-2">
          <ImageReveal className="relative aspect-square overflow-hidden lg:aspect-auto lg:min-h-[44rem]">
            <Image src={home.philosophyImageUrl} alt="Irisan lapis legit" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </ImageReveal>
          <div className="flex flex-col justify-center px-5 py-20 md:px-16 lg:py-28">
            <LapisRule layers={7} className="mb-12 max-w-40 opacity-70" />
            <SplitText className="max-w-lg text-4xl leading-[1.05] md:text-6xl" text={home.philosophyHeading} />
            <Paragraphs text={home.philosophyBody} className="mt-8 max-w-md text-base text-ivory/80 md:text-lg" />
            <dl className="mt-12 grid max-w-md grid-cols-2 gap-x-8 gap-y-6 border-t border-ivory/20 pt-8 text-sm">
              <div><dt className="text-ivory/60">Pemesanan</dt><dd className="mt-1">Pre-order, paling lambat H-{s.poMinLeadDays}</dd></div>
              <div><dt className="text-ivory/60">Area</dt><dd className="mt-1">Sidoarjo &amp; Surabaya</dd></div>
            </dl>
          </div>
        </div>
      </section>

      {/* Featured products */}
      {featured.length > 0 && (
        <section className="container-x py-24 md:py-36">
          <SplitText className="text-4xl leading-[1.05] md:text-6xl" text="Pilihan untuk dipesan" />
          <div className="mt-14 grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Custom order */}
      <section className="container-x pb-24 md:pb-36">
        <div className="grid items-center gap-10 border-y border-line py-14 md:grid-cols-12 md:py-20">
          <ImageReveal className="relative aspect-[4/3] overflow-hidden bg-cream md:col-span-5">
            <Image src={home.customOrderImageUrl} alt="Kue dalam kemasan individual" fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
          </ImageReveal>
          <div className="md:col-span-6 md:col-start-7">
            <SplitText className="text-4xl leading-[1.05] md:text-5xl" text={home.customOrderHeading} />
            <Paragraphs text={home.customOrderBody} className="mt-6 max-w-md text-base text-cocoa/85" />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/custom-order" className="btn btn-dark">Lihat pilihan custom</Link>
              <a href={waCustom} target="_blank" rel="noopener noreferrer" className="btn btn-line">Diskusi di WhatsApp</a>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery strip */}
      {gallery.length > 0 && (
        <section className="pb-24 md:pb-36">
          <div className="container-x flex items-end justify-between gap-6">
            <SplitText className="text-4xl md:text-6xl" text="Dari dapur kami" />
            <Link href="/gallery" className="hit text-sm font-semibold link-under">Buka galeri</Link>
          </div>
          <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 md:px-10 [scrollbar-width:thin]">
            {gallery.slice(0, 8).map((g, i) => (
              <figure key={g.id} className={`relative shrink-0 snap-start overflow-hidden bg-cream ${i % 3 === 0 ? "aspect-[3/4] w-[72vw] sm:w-[22rem]" : "aspect-square w-[60vw] sm:w-[18rem] self-end"}`}>
                <Image src={g.url} alt={g.alt} fill sizes="(min-width:640px) 22rem, 72vw" className="object-cover" />
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials (only real, admin-published ones) */}
      {testimonials.length > 0 && (
        <section className="bg-cream/60 py-24 md:py-32">
          <div className="container-x">
            <SplitText className="text-4xl md:text-6xl" text="Kata pelanggan" />
            <div className="mt-12 grid gap-10 md:grid-cols-3">
              {testimonials.slice(0, 3).map((t) => (
                <figure key={t.id} className="border-t border-cocoa/30 pt-8">
                  <blockquote className="font-display text-2xl leading-snug">“{t.content}”</blockquote>
                  <figcaption className="mt-6 text-sm text-umber">{t.customerName}{t.productName ? `, ${t.productName}` : ""}</figcaption>
                </figure>
              ))}
            </div>
            <Link href="/testimonials" className="hit mt-12 inline-block text-sm font-semibold link-under">Semua ulasan</Link>
          </div>
        </section>
      )}

      {/* Journal */}
      {articles.length > 0 && (
        <section className="container-x py-24 md:py-32">
          <div className="flex items-end justify-between gap-6">
            <SplitText className="text-4xl md:text-6xl" text="Jurnal" />
            <Link href="/journal" className="hit text-sm font-semibold link-under">Semua tulisan</Link>
          </div>
          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {articles.map((a) => (
              <Link key={a.id} href={`/journal/${a.slug}`} className="group block">
                {a.coverImageUrl && <div className="relative aspect-[3/2] overflow-hidden bg-cream"><Image src={a.coverImageUrl} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" /></div>}
                <h3 className="mt-5 font-display text-2xl leading-tight">{a.title}</h3>
                <p className="mt-2 text-sm text-umber">{a.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Contact */}
      <section className="border-t border-line">
        <div className="container-x grid gap-12 py-24 md:grid-cols-2 md:py-32">
          <div>
            <SplitText className="text-4xl leading-[1.05] md:text-6xl" text="Pesan untuk tanggal Anda." />
            <p className="mt-6 max-w-md text-base leading-relaxed text-umber">{s.serviceCoverage}</p>
          </div>
          <div className="space-y-6 text-base md:pt-3">
            <p>{s.address}</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-dark">Pesan via WhatsApp</a>
              <Link href="/contact" className="btn btn-line">Lihat lokasi</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
