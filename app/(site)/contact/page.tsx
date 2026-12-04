import type { Metadata } from "next";
import { getSettings } from "@/backend/lib/data";
import { whatsappLink } from "@/backend/lib/po";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { Paragraphs } from "@/frontend/components/site/Paragraphs";

export const metadata: Metadata = { title: "Contact", description: "Alamat, WhatsApp, dan area layanan Indra Cake di Sidoarjo.", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const wa = whatsappLink(s.whatsappNumber, "Halo Indra Cake, saya ingin bertanya.");
  return (
    <>
      <PageIntro title="Contact" lead="Pemesanan dan pertanyaan dilayani melalui WhatsApp." />
      <section className="container-x grid gap-14 pb-24 md:pb-32 lg:grid-cols-12">
        <dl className="space-y-8 lg:col-span-5">
          <div><dt className="label">WhatsApp</dt><dd><a href={wa} target="_blank" rel="noopener noreferrer" className="font-display text-3xl link-under">+{s.whatsappNumber}</a></dd></div>
          {s.instagramUrl && <div><dt className="label">Instagram</dt><dd><a href={s.instagramUrl} target="_blank" rel="noopener noreferrer" className="font-display text-3xl link-under">@byindracake</a></dd></div>}
          <div><dt className="label">Alamat</dt><dd className="mt-1 leading-relaxed">{s.address}{s.mapsUrl && <> <a href={s.mapsUrl} target="_blank" rel="noopener noreferrer" className="hit mt-2 block w-fit text-sm font-semibold link-under">Buka di Google Maps</a></>}</dd></div>
          <div><dt className="label">Area layanan</dt><dd className="mt-1 leading-relaxed">{s.serviceCoverage}</dd></div>
          <div><dt className="label">Pembayaran</dt><dd className="mt-1"><Paragraphs text={s.paymentInstructions} /></dd></div>
          <div><dt className="label">Pengiriman</dt><dd className="mt-1"><Paragraphs text={s.deliveryInfo} /></dd></div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-dark">Chat di WhatsApp</a>
        </dl>
        {s.mapsEmbedQuery && (
          <div className="relative min-h-[24rem] overflow-hidden bg-cream lg:col-span-6 lg:col-start-7">
            <iframe title="Lokasi Indra Cake di Google Maps" src={`https://www.google.com/maps?q=${encodeURIComponent(s.mapsEmbedQuery)}&output=embed`}
              className="absolute inset-0 size-full grayscale-[40%] sepia-[15%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        )}
      </section>
    </>
  );
}
