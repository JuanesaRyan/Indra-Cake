import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "@/frontend/styles/globals.css";

const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], display: "swap" });
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"], display: "swap" });

import { siteUrl } from "@/backend/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Indra Cake — Kue lapis & kue kering tradisional, Sidoarjo", template: "%s | Indra Cake" },
  description: "Kue lapis legit, nastar, dan kue salju tradisional dari Sidoarjo. Pre-order melalui WhatsApp untuk Sidoarjo dan Surabaya.",
  openGraph: { type: "website", locale: "id_ID", siteName: "Indra Cake", images: ["/images/lapis-legit-block.jpg"] },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#f8f4ec", viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${cormorant.variable} ${manrope.variable} antialiased`}>
      <body className="min-h-dvh flex flex-col">{children}</body>
    </html>
  );
}
