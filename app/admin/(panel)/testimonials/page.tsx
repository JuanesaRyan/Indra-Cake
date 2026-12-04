import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, Checkbox, Input, Textarea } from "@/frontend/components/admin/fields";
import { deleteTestimonial, saveTestimonial } from "@/backend/actions/testimonials";

export const metadata = { title: "Testimoni" };

type T = { id: string; customerName: string; content: string; productName: string | null; rating: number | null; isPublished: boolean; sortOrder: number };
function Fields({ t }: { t?: T }) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {t && <input type="hidden" name="id" value={t.id} />}
      <Input label="Nama pelanggan" name="customerName" defaultValue={t?.customerName} required />
      <Input label="Produk (opsional)" name="productName" defaultValue={t?.productName ?? ""} />
      <Textarea label="Isi ulasan (salin dari pesan pelanggan)" name="content" defaultValue={t?.content} required className="md:col-span-2" />
      <Input label="Nilai 1–5 (opsional)" name="rating" type="number" min={1} max={5} defaultValue={t?.rating ?? ""} />
      <Input label="Urutan" name="sortOrder" type="number" defaultValue={t?.sortOrder ?? 0} />
      <Checkbox label="Tampilkan di situs" name="isPublished" defaultChecked={t?.isPublished} />
    </div>
  );
}

export default async function TestimonialsAdmin() {
  const items = await db.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHead title="Testimoni" lead="Hanya masukkan ulasan asli dari pelanggan, dengan izin mereka." />
      <div className="space-y-6">
        <Card title="Tambah testimoni"><ActionForm action={saveTestimonial} submitLabel="Tambah" resetOnSuccess><Fields /></ActionForm></Card>
        {items.map((t) => (
          <Card key={t.id} title={`${t.customerName}${t.isPublished ? "" : " (draf)"}`}>
            <ActionForm action={saveTestimonial}><Fields t={t} /></ActionForm>
            <ActionForm action={deleteTestimonial} confirmText="Hapus data ini? Tindakan ini tidak bisa dibatalkan." submitLabel="Hapus" className="mt-4 border-t border-line pt-4 [&_button]:!bg-transparent [&_button]:!text-red-800 [&_button]:!px-0"><input type="hidden" name="id" value={t.id} /></ActionForm>
          </Card>
        ))}
      </div>
    </>
  );
}
