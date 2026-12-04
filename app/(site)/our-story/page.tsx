import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getHomepage } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { Paragraphs } from "@/frontend/components/site/Paragraphs";

export const metadata: Metadata = { title: "Our Story", description: "Cerita Indra Cake, pembuat kue tradisional di Sidoarjo.", alternates: { canonical: "/our-story" } };

export default async function StoryPage() {
  const h = await getHomepage();
  return (
    <>
      <PageIntro title="Our Story" lead={h.introHeading} />
      <section className="container-x grid gap-12 pb-24 lg:grid-cols-12 md:pb-32">
        <div className="relative aspect-[4/5] overflow-hidden bg-cream lg:col-span-5">
          <Image src={h.introImageUrl} alt="Kue kering Indra Cake dalam toples" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" priority />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Paragraphs text={h.storyBody} className="font-display text-2xl leading-snug md:text-3xl [&_p]:leading-snug" />
          <Paragraphs text={h.introBody} className="mt-10 max-w-lg text-cocoa/85" />
          <h2 className="mt-16 text-3xl md:text-4xl">{h.philosophyHeading}</h2>
          <Paragraphs text={h.philosophyBody} className="mt-5 max-w-lg text-cocoa/85" />
          <Link href="/collections" className="btn btn-dark mt-10">Lihat koleksi</Link>
        </div>
      </section>
    </>
  );
}
