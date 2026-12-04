import type { Metadata } from "next";
import Image from "next/image";
import { getHomepage, getSettings } from "@/backend/lib/data";
import { whatsappLink } from "@/backend/lib/po";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { Paragraphs } from "@/frontend/components/site/Paragraphs";

export const metadata: Metadata = { title: "Custom Order", description: "Pesanan khusus Indra Cake untuk hampers, acara keluarga, dan jumlah besar.", alternates: { canonical: "/custom-order" } };

const STEPS = [
  ["Ceritakan kebutuhan Anda", "Jenis kue, jumlah, tanggal acara, dan kemasan yang diinginkan."],
  ["Terima penawaran", "Kami konfirmasi ketersediaan, harga, dan besaran DP melalui WhatsApp."],
  ["Bayar DP", "Pembayaran melalui transfer bank atau QRIS. Pesanan masuk jadwal produksi setelah DP diterima."],
  ["Ambil atau terima kiriman", "Pesanan siap di tanggal yang disepakati."],
];

export default async function CustomOrderPage() {
  const [h, s] = await Promise.all([getHomepage(), getSettings()]);
  const wa = whatsappLink(s.whatsappNumber, "Halo Indra Cake, saya ingin pesanan khusus.\n\nJenis kue:\nJumlah:\nTanggal acara:\nKemasan:\nCatatan:");
  return (
    <>
      <PageIntro title={h.customOrderHeading} lead={h.customOrderBody} />
      <section className="container-x grid gap-14 pb-24 md:pb-32 lg:grid-cols-12">
        <div className="relative aspect-[4/5] overflow-hidden bg-cream lg:col-span-5">
          <Image src={h.customOrderImageUrl} alt="Kue dalam kemasan individual" fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <h2 className="text-3xl md:text-4xl">Yang bisa disesuaikan</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {["Jenis dan kombinasi kue", "Ukuran toples atau loyang", "Kemasan hampers dan kartu ucapan", "Jumlah besar untuk acara"].map((x) => <li key={x} className="py-4">{x}</li>)}
          </ul>
          <h2 className="mt-14 text-3xl md:text-4xl">Cara memesan</h2>
          <ol className="mt-6 space-y-6">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="grid grid-cols-[2.5rem_1fr] gap-2">
                <span className="font-display text-3xl text-umber">{i + 1}</span>
                <div><p className="font-semibold">{t}</p><p className="mt-1 text-sm text-cocoa/80">{d}</p></div>
              </li>
            ))}
          </ol>
          <Paragraphs text={`Batas pemesanan H-${s.poMinLeadDays}. Untuk jumlah besar, hubungi kami lebih awal.`} className="mt-10 text-sm text-umber" />
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-8">Diskusi di WhatsApp</a>
        </div>
      </section>
    </>
  );
}
