import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getArticles } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";

export const metadata: Metadata = { title: "Journal", description: "Cerita kue tradisional, warisan kuliner Bangka Belitung, dan saran penyajian dari Indra Cake.", alternates: { canonical: "/journal" } };

export default async function JournalPage() {
  const articles = await getArticles();
  const [lead, ...rest] = articles;
  const date = (d: Date | null) => (d ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(d) : "");
  return (
    <>
      <PageIntro title="Journal" lead="Cerita di balik kue tradisional, warisan rasa, dan cara menyajikannya." />
      <section className="container-x pb-24 md:pb-32">
        {!lead && <p className="text-umber">Tulisan pertama sedang disiapkan.</p>}
        {lead && (
          <Link href={`/journal/${lead.slug}`} className="group grid gap-8 border-b border-line pb-14 md:grid-cols-2 md:items-end">
            {lead.coverImageUrl && <div className="relative aspect-[4/3] overflow-hidden bg-cream"><Image src={lead.coverImageUrl} alt="" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" priority /></div>}
            <div>
              <p className="text-sm text-umber">{date(lead.publishedAt)}</p>
              <h2 className="mt-3 text-4xl leading-tight md:text-5xl">{lead.title}</h2>
              <p className="mt-4 max-w-md text-cocoa/80">{lead.excerpt}</p>
            </div>
          </Link>
        )}
        <div className="mt-14 grid gap-12 md:grid-cols-3">
          {rest.map((a) => (
            <Link key={a.id} href={`/journal/${a.slug}`} className="group block">
              {a.coverImageUrl && <div className="relative aspect-[3/2] overflow-hidden bg-cream"><Image src={a.coverImageUrl} alt="" fill sizes="33vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" /></div>}
              <p className="mt-5 text-sm text-umber">{date(a.publishedAt)}</p>
              <h3 className="mt-2 font-display text-2xl">{a.title}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
