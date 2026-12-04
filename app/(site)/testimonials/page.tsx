import type { Metadata } from "next";
import { getTestimonials } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";

export const metadata: Metadata = { title: "Testimonials", description: "Ulasan pelanggan Indra Cake.", alternates: { canonical: "/testimonials" } };

export default async function TestimonialsPage() {
  const items = await getTestimonials();
  return (
    <>
      <PageIntro title="Kata pelanggan" />
      <section className="container-x pb-24 md:pb-32">
        {items.length ? (
          <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
            {items.map((t) => (
              <figure key={t.id} className="border-t border-cocoa/30 pt-8">
                <blockquote className="font-display text-2xl leading-snug md:text-3xl">“{t.content}”</blockquote>
                <figcaption className="mt-6 text-sm text-umber">{t.customerName}{t.productName ? `, ${t.productName}` : ""}{t.rating ? ` · ${t.rating}/5` : ""}</figcaption>
              </figure>
            ))}
          </div>
        ) : <p className="max-w-md text-umber">Ulasan pelanggan akan tampil di sini setelah ditambahkan dari dasbor.</p>}
      </section>
    </>
  );
}
