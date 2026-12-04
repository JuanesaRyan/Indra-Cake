"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "./nav";
import { OrderListButton } from "./order/OrderDrawer";


export function Header({ waLink, logoUrl }: { waLink: string; logoUrl: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // Menu stays open only for the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const headerRef = useRef<HTMLElement>(null);
  const [menuTop, setMenuTop] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  function toggleMenu() {
    // The menu panel starts right under the header, wherever the announcement bar has scrolled it.
    setMenuTop(headerRef.current?.getBoundingClientRect().bottom ?? 0);
    setOpenOn(open ? null : pathname);
  }

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
    <header ref={headerRef} className={`sticky top-0 z-40 transition-[background-color,border-color] duration-500 border-b ${scrolled || open ? "bg-ivory/95 backdrop-blur border-line" : "bg-transparent border-transparent"}`}>
      <div className="container-x flex h-18 items-center justify-between gap-6 md:h-20">
        <Link href="/" className="flex items-center gap-3" aria-label="Indra Cake, ke beranda">
          <Image src={logoUrl} alt="" width={48} height={48} className={`transition-all duration-500 ${scrolled ? "size-10" : "size-12"}`} priority />
          <span className="font-display text-xl tracking-[0.18em] text-cocoa">INDRA CAKE</span>
        </Link>
        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-sm">
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}
                  className={`link-under py-1 ${isActive(n.href) ? "bg-[length:100%_1px]" : ""}`}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <OrderListButton />
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-dark hidden sm:inline-flex !min-h-11 !px-5">Pesan via WhatsApp</a>
          <button type="button" onClick={toggleMenu} aria-expanded={open} aria-controls="mobile-nav"
            className="grid size-11 place-items-center lg:hidden" aria-label={open ? "Tutup menu" : "Buka menu"}>
            <span className="relative block h-3 w-6">
              <span className={`absolute left-0 h-px w-6 bg-cocoa transition-transform duration-500 ${open ? "top-1.5 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-6 bg-cocoa transition-transform duration-500 ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
            </span>
          </button>
        </div>
      </div>
    </header>
      {/* Fixed panel from the header to the bottom; extra bottom padding keeps the last button above Safari/Chrome floating toolbars. */}
      <div id="mobile-nav" hidden={!open} data-lenis-prevent style={{ top: menuTop }}
        className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto overscroll-contain border-t border-line bg-ivory lg:hidden">
        <nav aria-label="Navigasi seluler" className="container-x flex flex-col pt-4 pb-[calc(6rem+env(safe-area-inset-bottom))]">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="border-b border-line py-3.5 font-display text-3xl" aria-current={isActive(n.href) ? "page" : undefined}>{n.label}</Link>
          ))}
          <Link href="/custom-order" className="border-b border-line py-3.5 font-display text-3xl">Custom Order</Link>
          <Link href="/faq" className="border-b border-line py-3.5 font-display text-3xl">FAQ</Link>
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-dark mt-8">Pesan via WhatsApp</a>
        </nav>
      </div>
    </>
  );
}
