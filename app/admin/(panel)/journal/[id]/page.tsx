import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { ArticleFields } from "@/frontend/components/admin/ArticleFields";
import { deleteArticle, updateArticle } from "@/backend/actions/journal";

export const metadata = { title: "Ubah artikel" };

export default async function EditArticle({ params, searchParams }: PageProps<"/admin/journal/[id]">) {
  const a = await db.journalArticle.findUnique({ where: { id: (await params).id } });
  if (!a) notFound();
  return (
    <>
      <PageHead title={a.title} action={a.isPublished ? <Link href={`/journal/${a.slug}`} target="_blank" className="btn btn-line">Lihat di situs</Link> : undefined} />
      {(await searchParams).saved && <p className="mb-6 border border-emerald-700/30 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">Artikel tersimpan.</p>}
      <ActionForm action={updateArticle} submitLabel="Simpan perubahan"><ArticleFields a={a} /></ActionForm>
      <ActionForm action={deleteArticle} submitLabel="Hapus artikel" confirmText="Hapus artikel ini? Tindakan ini tidak bisa dibatalkan." className="mt-10 border-t border-line pt-6 [&_button]:!bg-transparent [&_button]:!text-red-800 [&_button]:!px-0"><input type="hidden" name="id" value={a.id} /></ActionForm>
    </>
  );
}
