import { Card, Checkbox, ImageInput, Input, Textarea } from "./fields";

type A = { id: string; title: string; slug: string; excerpt: string; content: string; coverImageUrl: string | null; isPublished: boolean; publishedAt: Date | null; seoTitle: string | null; seoDescription: string | null };

export function ArticleFields({ a }: { a?: A }) {
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      {a && <input type="hidden" name="id" value={a.id} />}
      <div className="space-y-6 xl:col-span-2">
        <Card title="Isi artikel">
          <div className="space-y-5">
            <Input label="Judul" name="title" defaultValue={a?.title} required />
            <Input label="Slug URL (kosongkan untuk otomatis)" name="slug" defaultValue={a?.slug} />
            <Textarea label="Ringkasan" name="excerpt" defaultValue={a?.excerpt} rows={2} required />
            <Textarea label="Isi (baris kosong = paragraf baru)" name="content" defaultValue={a?.content} rows={16} required />
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Terbit">
          <div className="space-y-5">
            <Checkbox label="Terbitkan di situs" name="isPublished" defaultChecked={a?.isPublished} />
            <Input label="Tanggal terbit (opsional)" name="publishedAt" type="date" defaultValue={a?.publishedAt?.toISOString().slice(0, 10) ?? ""} />
            <ImageInput label="Gambar sampul" name="cover" current={a?.coverImageUrl} />
          </div>
        </Card>
        <Card title="SEO">
          <div className="space-y-5">
            <Input label="Judul SEO (maks 70)" name="seoTitle" maxLength={70} defaultValue={a?.seoTitle ?? ""} />
            <Textarea label="Deskripsi SEO (maks 170)" name="seoDescription" maxLength={170} rows={3} defaultValue={a?.seoDescription ?? ""} />
          </div>
        </Card>
      </div>
    </div>
  );
}
