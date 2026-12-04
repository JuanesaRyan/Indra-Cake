import Link from "next/link";
import { db } from "@/backend/lib/db";
import { PageHead } from "@/frontend/components/admin/PageHead";
import { ActionForm } from "@/frontend/components/admin/ActionForm";
import { Card, Checkbox, ImageInput, Input, Textarea } from "@/frontend/components/admin/fields";
import { saveHomepage } from "@/backend/actions/homepage";

export const metadata = { title: "Beranda" };

export default async function HomepageAdmin() {
  const h = await db.homepageContent.findUniqueOrThrow({ where: { id: 1 } });
  return (
    <>
      <PageHead title="Konten beranda" lead="Produk unggulan diatur dari menu Produk (centang 'Tampilkan di beranda')." action={<Link href="/" target="_blank" className="btn btn-line">Lihat beranda</Link>} />
      <ActionForm action={saveHomepage} submitLabel="Simpan konten">
        <div className="space-y-6">
          <Card title="Pengumuman">
            <div className="space-y-4"><Input label="Teks pengumuman (bar paling atas)" name="announcement" defaultValue={h.announcement ?? ""} /><Checkbox label="Tampilkan pengumuman" name="announcementActive" defaultChecked={h.announcementActive} /></div>
          </Card>
          <Card title="Hero">
            <div className="grid gap-5 md:grid-cols-2"><div className="space-y-5"><Input label="Judul utama" name="heroHeadline" defaultValue={h.heroHeadline} required /><Textarea label="Deskripsi" name="heroDescription" defaultValue={h.heroDescription} rows={3} required /></div><ImageInput label="Foto hero" name="hero" current={h.heroImageUrl} /></div>
          </Card>
          <Card title="Perkenalan brand">
            <div className="grid gap-5 md:grid-cols-2"><div className="space-y-5"><Input label="Judul" name="introHeading" defaultValue={h.introHeading} required /><Textarea label="Isi" name="introBody" defaultValue={h.introBody} rows={6} required /></div><ImageInput label="Foto" name="intro" current={h.introImageUrl} /></div>
          </Card>
          <Card title="Filosofi brand">
            <div className="grid gap-5 md:grid-cols-2"><div className="space-y-5"><Input label="Judul" name="philosophyHeading" defaultValue={h.philosophyHeading} required /><Textarea label="Isi" name="philosophyBody" defaultValue={h.philosophyBody} rows={5} required /></div><ImageInput label="Foto" name="philosophy" current={h.philosophyImageUrl} /></div>
          </Card>
          <Card title="Pesanan khusus">
            <div className="grid gap-5 md:grid-cols-2"><div className="space-y-5"><Input label="Judul" name="customOrderHeading" defaultValue={h.customOrderHeading} required /><Textarea label="Isi" name="customOrderBody" defaultValue={h.customOrderBody} rows={4} required /></div><ImageInput label="Foto" name="customOrder" current={h.customOrderImageUrl} /></div>
          </Card>
          <Card title="Halaman Our Story"><Textarea label="Cerita brand (baris kosong = paragraf baru)" name="storyBody" defaultValue={h.storyBody} rows={10} required /></Card>
        </div>
      </ActionForm>
    </>
  );
}
