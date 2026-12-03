import { LapisRule } from "./LapisRule";
import { SplitText } from "./SplitText";
import { Reveal } from "./Reveal";

export function PageIntro({ title, lead }: { title: string; lead?: string }) {
  return (
    <section className="container-x pb-12 pt-10 md:pb-16 md:pt-16">
      <SplitText as="h1" onLoad delay={0.15} text={title} className="max-w-4xl text-5xl leading-[1.02] md:text-7xl" />
      {lead && <Reveal onLoad delay={0.6}><p className="mt-6 max-w-xl text-base leading-relaxed text-umber md:text-lg">{lead}</p></Reveal>}
      <LapisRule className="mt-10 max-w-40" layers={5} />
    </section>
  );
}
