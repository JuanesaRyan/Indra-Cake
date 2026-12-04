import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/backend/lib/data";
import { Paragraphs } from "@/frontend/components/site/Paragraphs";
import { LapisRule } from "@/frontend/components/site/LapisRule";

export async function generateMetadata({ params }: PageProps<"/journal/[slug]">): Promise<Metadata> {
  const a = await getArticle((await params).slug);
  if (!a) return {};
  return {
    title: a.seoTitle || a.title, description: a.seoDescription || a.excerpt, alternates: { canonical: `/journal/${a.slug}` },
    openGraph: { type: "article", title: a.title, description: a.excerpt, images: a.coverImageUrl ? [a.coverImageUrl] : undefined, publishedTime: a.publishedAt?.toISOString() },
  };
}

export default async function ArticlePage({ params }: PageProps<"/journal/[slug]">) {
  const a = await getArticle((await params).slug);
  if (!a) notFound();
  return (
    <article className="pb-24 pt-10 md:pb-32">
      <header className="container-x max-w-4xl">
        <Link href="/journal" className="text-sm link-under">Journal</Link>
        <h1 className="mt-6 text-5xl leading-[1.02] md:text-7xl">{a.title}</h1>
        {a.publishedAt && <p className="mt-6 text-sm text-umber">{new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(a.publishedAt)}</p>}
      </header>
      {a.coverImageUrl && <div className="container-x mt-12"><div className="relative aspect-[16/9] overflow-hidden bg-cream"><Image src={a.coverImageUrl} alt={a.title} fill priority sizes="100vw" className="object-cover" /></div></div>}
      <div className="container-x mt-14 max-w-2xl">
        <p className="font-display text-2xl leading-snug">{a.excerpt}</p>
        <LapisRule className="my-10 max-w-24" layers={5} />
        <Paragraphs text={a.content} className="text-lg text-cocoa/90" />
      </div>
    </article>
  );
}
