import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/backend/lib/auth";
import { logout } from "@/backend/actions/auth";
import { AdminNav } from "@/frontend/components/admin/AdminNav";

export const metadata: Metadata = { title: { default: "Dasbor", template: "%s | Dasbor Indra Cake" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireAdmin();
  return (
    <div className="flex min-h-dvh flex-col bg-[#f3eee5] lg:flex-row">
      <aside className="border-b border-line bg-ivory lg:sticky lg:top-0 lg:h-dvh lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-3 p-4 lg:p-6">
          <Link href="/admin" className="flex items-center gap-3">
            <Image src="/images/logo.png" alt="" width={40} height={40} />
            <span className="font-display text-lg tracking-[0.14em]">INDRA CAKE</span>
          </Link>
          <Link href="/" target="_blank" className="text-xs link-under lg:hidden">Lihat situs</Link>
        </div>
        <AdminNav isOwner={session.role === "OWNER"} />
        <div className="hidden border-t border-line p-6 text-sm lg:block">
          <p className="font-semibold">{session.name}</p>
          <p className="truncate text-xs text-umber">{session.email}</p>
          <div className="mt-4 flex gap-4">
            <Link href="/" target="_blank" className="link-under">Lihat situs</Link>
            <form action={logout}><button className="link-under">Keluar</button></form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-4 md:p-8 lg:p-10">
        {children}
        <form action={logout} className="mt-10 lg:hidden"><button className="text-sm link-under">Keluar ({session.email})</button></form>
      </div>
    </div>
  );
}
