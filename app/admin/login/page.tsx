import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { getSession } from "@/backend/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/admin");
  return (
    <main className="grid min-h-dvh place-items-center bg-cream/60 px-5">
      <div className="w-full max-w-sm border border-line bg-ivory p-8">
        <Image src="/images/logo.png" alt="Indra Cake" width={72} height={72} />
        <h1 className="mt-6 text-4xl">Dasbor Indra Cake</h1>
        <p className="mt-2 text-sm text-umber">Masuk untuk mengelola produk, pesanan, dan konten situs.</p>
        <LoginForm />
      </div>
    </main>
  );
}
