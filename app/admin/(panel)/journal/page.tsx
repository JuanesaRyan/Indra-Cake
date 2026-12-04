import Link from "next/link";
import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";

export const metadata = { title: "Jurnal" };

export default async function JournalAdmin() {
  const articles = await db.journalArticle.findMany({ orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHead title="Jurnal" action={<Link href="/admin/journal/new" className="btn btn-dark">Tulis artikel</Link>} />
      <ul className="divide-y divide-line border border-line bg-ivory">
        {articles.map((a) => (
          <li key={a.id}><Link href={`/admin/journal/${a.id}`} className="flex justify-between gap-4 p-4 hover:bg-cream/50">
            <span><span className="font-semibold">{a.title}</span><span className="block text-xs text-umber">/{a.slug}</span></span>
            <span className="text-sm">{a.isPublished ? `Terbit ${a.publishedAt ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(a.publishedAt) : ""}` : "Draf"}</span>
          </Link></li>
        ))}
        {!articles.length && <li className="p-10 text-center text-umber">Belum ada artikel.</li>}
      </ul>
    </>
  );
}
