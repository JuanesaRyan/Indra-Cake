import type { Metadata } from "next";
import { getGallery } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { GalleryGrid } from "@/frontend/components/site/GalleryGrid";

export const metadata: Metadata = { title: "Gallery", description: "Foto kue, kemasan, dan koleksi Indra Cake.", alternates: { canonical: "/gallery" } };

export default async function GalleryPage() {
  const images = await getGallery();
  return (
    <>
      <PageIntro title="Gallery" lead="Kue, kemasan, dan detail dari dapur kami." />
      <section className="container-x pb-24 md:pb-32">
        {images.length ? <GalleryGrid images={images.map(({ id, url, alt, caption }) => ({ id, url, alt, caption }))} /> : <p className="text-umber">Galeri sedang disiapkan.</p>}
      </section>
    </>
  );
}
