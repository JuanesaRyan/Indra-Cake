import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, Checkbox, Input, Textarea } from "@/frontend/components/admin/fields";
import { deleteFaq, saveFaq } from "@/backend/actions/faq";

export const metadata = { title: "FAQ" };

function Fields({ f }: { f?: { id: string; question: string; answer: string; isPublished: boolean; sortOrder: number } }) {
  return (
    <div className="grid gap-5 md:grid-cols-[1fr_8rem]">
      {f && <input type="hidden" name="id" value={f.id} />}
      <Input label="Pertanyaan" name="question" defaultValue={f?.question} required />
      <Input label="Urutan" name="sortOrder" type="number" defaultValue={f?.sortOrder ?? 0} />
      <Textarea label="Jawaban" name="answer" defaultValue={f?.answer} required className="md:col-span-2" rows={3} />
      <Checkbox label="Tampilkan" name="isPublished" defaultChecked={f?.isPublished ?? true} />
    </div>
  );
}

export default async function FaqAdmin() {
  const faqs = await db.faq.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageHead title="FAQ" />
      <div className="space-y-6">
        {faqs.map((f) => (
          <Card key={f.id}>
            <ActionForm action={saveFaq}><Fields f={f} /></ActionForm>
            <ActionForm action={deleteFaq} confirmText="Hapus data ini? Tindakan ini tidak bisa dibatalkan." submitLabel="Hapus" className="mt-4 border-t border-line pt-4 [&_button]:!bg-transparent [&_button]:!text-red-800 [&_button]:!px-0"><input type="hidden" name="id" value={f.id} /></ActionForm>
          </Card>
        ))}
        <Card title="Tambah pertanyaan"><ActionForm action={saveFaq} submitLabel="Tambah" resetOnSuccess><Fields /></ActionForm></Card>
      </div>
    </>
  );
}
