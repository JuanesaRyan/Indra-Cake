import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, Checkbox, ImageInput, Input } from "@/frontend/components/admin/fields";
import { deleteGalleryImage, moveGalleryImage, saveGalleryImage } from "@/backend/actions/gallery";

export const metadata = { title: "Galeri" };
const ghost = "[&_button]:!bg-transparent [&_button]:!text-cocoa [&_button]:!px-0 [&_button]:!min-h-8 [&_button]:underline";

export default async function GalleryAdmin() {
  const images = await db.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return (
    <>
      <PageHead title="Galeri" lead="Foto tampil di halaman galeri dan beranda sesuai urutan di sini." />
      <Card title="Tambah foto">
        <ActionForm action={saveGalleryImage} submitLabel="Tambah foto" resetOnSuccess>
          <div className="grid gap-5 md:grid-cols-2">
            <ImageInput label="Foto" name="image" />
            <div className="space-y-5"><Input label="Teks alternatif (deskripsi foto)" name="alt" required /><Input label="Keterangan (opsional)" name="caption" /><Checkbox label="Tampilkan" name="isPublished" defaultChecked /></div>
          </div>
        </ActionForm>
      </Card>
      <ul className="mt-8 grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
        {images.map((g, i) => (
          <li key={g.id} className="border border-line bg-white/60 p-4">
            <ActionForm action={saveGalleryImage} submitLabel="Simpan">
              <input type="hidden" name="id" value={g.id} />
              <input type="hidden" name="sortOrder" value={g.sortOrder} />
              <ImageInput label={`Foto ${i + 1}`} name="image" current={g.url} />
              <div className="mt-4 space-y-4"><Input label="Teks alternatif" name="alt" defaultValue={g.alt} required /><Input label="Keterangan" name="caption" defaultValue={g.caption ?? ""} /><Checkbox label="Tampilkan" name="isPublished" defaultChecked={g.isPublished} /></div>
            </ActionForm>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 border-t border-line pt-3 text-sm">
              <ActionForm action={moveGalleryImage} submitLabel="Naikkan" inline className={ghost}><input type="hidden" name="id" value={g.id} /><input type="hidden" name="dir" value="-1" /></ActionForm>
              <ActionForm action={moveGalleryImage} submitLabel="Turunkan" inline className={ghost}><input type="hidden" name="id" value={g.id} /><input type="hidden" name="dir" value="1" /></ActionForm>
              <ActionForm action={deleteGalleryImage} confirmText="Hapus data ini? Tindakan ini tidak bisa dibatalkan." submitLabel="Hapus" inline className={`${ghost} [&_button]:!text-red-800`}><input type="hidden" name="id" value={g.id} /></ActionForm>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
