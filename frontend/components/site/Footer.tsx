import Image from "next/image";
import Link from "next/link";
import { NAV } from "./nav";
import { LapisRule } from "./LapisRule";

type Props = { description: string; address: string; whatsapp: string; waLink: string; instagramUrl: string | null; coverage: string };

export function Footer({ description, address, whatsapp, waLink, instagramUrl, coverage }: Props) {
  const more = [
    { href: "/custom-order", label: "Custom Order" }, { href: "/testimonials", label: "Testimonials" },
    { href: "/faq", label: "FAQ" }, { href: "/privacy-policy", label: "Kebijakan Privasi" }, { href: "/terms", label: "Syarat & Ketentuan" },
  ];
  return (
    <footer className="mt-auto bg-cocoa text-ivory">
      <LapisRule layers={5} className="opacity-60" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-4">
          <Image src="/images/logo-light.png" alt="Logo Indra Cake" width={112} height={112} />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/75">{description}</p>
        </div>
        <nav aria-label="Navigasi footer" className="grid grid-cols-2 gap-8 text-sm md:col-span-4">
          <ul className="space-y-3">{NAV.map((n) => <li key={n.href}><Link className="link-under" href={n.href}>{n.label}</Link></li>)}</ul>
          <ul className="space-y-3">{more.map((n) => <li key={n.href}><Link className="link-under" href={n.href}>{n.label}</Link></li>)}</ul>
        </nav>
        <address className="space-y-4 text-sm not-italic leading-relaxed text-ivory/85 md:col-span-4">
          <p>{address}</p>
          <p className="text-ivory/70">{coverage}</p>
          <p><a className="link-under" href={waLink} target="_blank" rel="noopener noreferrer">WhatsApp {whatsapp}</a></p>
          {instagramUrl && <p><a className="link-under" href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram @byindracake</a></p>}
        </address>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-ivory/15 py-6 text-xs text-ivory/60 sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} Indra Cake. Hak cipta dilindungi.</p>
        <p>Sidoarjo, Jawa Timur</p>
      </div>
    </footer>
  );
}
