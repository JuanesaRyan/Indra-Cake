import type { Metadata } from "next";
import { getSettings } from "@/lib/data";
import { PageIntro } from "@/components/site/PageIntro";
import { Paragraphs } from "@/components/site/Paragraphs";

export const metadata: Metadata = { title: "Kebijakan Privasi", alternates: { canonical: "/privacy-policy" } };

export default async function Page() {
  const s = await getSettings();
  return (
    <>
      <PageIntro title="Kebijakan Privasi" />
      <section className="container-x max-w-3xl pb-24 md:pb-32"><Paragraphs text={s.privacyPolicy} className="text-lg text-cocoa/90" /></section>
    </>
  );
}
