import { LapisRule } from "./LapisRule";

export function PageIntro({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="container-x pb-12 pt-10 md:pb-16 md:pt-16">
      <h1 className="max-w-4xl text-5xl leading-[1.02] md:text-7xl">{title}</h1>
      {lead && <p className="mt-6 max-w-xl text-base leading-relaxed text-umber md:text-lg">{lead}</p>}
      <LapisRule className="mt-10 max-w-40" layers={5} />
    </section>
  );
}
