import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, ImageInput, Input, Textarea } from "@/frontend/components/admin/fields";
import { deleteCategory, saveCategory } from "@/backend/actions/categories";

export const metadata = { title: "Kategori" };

function Fields({ c }: { c?: { id: string; name: string; slug: string; description: string | null; imageUrl: string | null; sortOrder: number } }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <Input label="Nama" name="name" defaultValue={c?.name} required />
      <Input label="Slug (kosongkan untuk otomatis)" name="slug" defaultValue={c?.slug} />
      <Textarea label="Deskripsi" name="description" defaultValue={c?.description ?? ""} rows={2} />
      <Input label="Urutan" name="sortOrder" type="number" defaultValue={c?.sortOrder ?? 0} />
      <ImageInput label="Gambar kategori" name="image" current={c?.imageUrl} />
    </div>
  );
}

export default async function CategoriesPage() {
  const cats = await db.productCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: true } } } });
  return (
    <>
      <PageHead title="Kategori" lead="Kategori tampil di halaman koleksi dan beranda sesuai urutan." />
      <div className="space-y-6">
        {cats.map((c) => (
          <Card key={c.id} title={`${c.name} (${c._count.products} produk)`}>
            <ActionForm action={saveCategory}><Fields c={c} /></ActionForm>
            <ActionForm action={deleteCategory} confirmText="Hapus data ini? Tindakan ini tidak bisa dibatalkan." submitLabel="Hapus kategori" className="mt-4 border-t border-line pt-4 [&_button]:!bg-transparent [&_button]:!text-red-800 [&_button]:!px-0"><input type="hidden" name="id" value={c.id} /></ActionForm>
          </Card>
        ))}
        <Card title="Tambah kategori"><ActionForm action={saveCategory} submitLabel="Tambah kategori" resetOnSuccess><Fields /></ActionForm></Card>
      </div>
    </>
  );
}
