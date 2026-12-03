"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  ["/admin", "Ringkasan"], ["/admin/orders", "Pesanan PO"], ["/admin/products", "Produk"], ["/admin/categories", "Kategori"],
  ["/admin/homepage", "Beranda"], ["/admin/gallery", "Galeri"], ["/admin/testimonials", "Testimoni"], ["/admin/journal", "Jurnal"],
  ["/admin/faq", "FAQ"], ["/admin/settings", "Pengaturan"],
] as const;

export function AdminNav({ isOwner }: { isOwner: boolean }) {
  const path = usePathname();
  const items = isOwner ? [...ITEMS, ["/admin/users", "Akun admin"] as const] : ITEMS;
  return (
    <nav aria-label="Menu admin" className="overflow-x-auto px-2 pb-3 lg:px-3 lg:pb-0">
      <ul className="flex gap-1 whitespace-nowrap text-sm lg:flex-col">
        {items.map(([href, label]) => {
          const active = href === "/admin" ? path === href : path.startsWith(href);
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`block px-3 py-2 transition-colors ${active ? "bg-cocoa text-ivory" : "hover:bg-cream"}`}>{label}</Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
