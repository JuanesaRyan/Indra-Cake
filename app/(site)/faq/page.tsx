import type { Metadata } from "next";
import { getFaqs } from "@/backend/lib/data";
import { PageIntro } from "@/frontend/components/site/PageIntro";
import { Paragraphs } from "@/frontend/components/site/Paragraphs";

export const metadata: Metadata = { title: "FAQ", description: "Pertanyaan umum tentang pre-order, pembayaran, dan pengiriman Indra Cake.", alternates: { canonical: "/faq" } };

export default async function FaqPage() {
  const faqs = await getFaqs();
  const jsonLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })) };
  return (
    <>
      <PageIntro title="Pertanyaan umum" />
      <section className="container-x max-w-3xl pb-24 md:pb-32">
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.id} className="group py-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-2xl [&::-webkit-details-marker]:hidden">
                {f.question}
                <span aria-hidden className="mt-2 text-lg transition-transform duration-500 group-open:rotate-45">+</span>
              </summary>
              <Paragraphs text={f.answer} className="mt-4 max-w-2xl text-cocoa/85" />
            </details>
          ))}
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
