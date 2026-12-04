import type { MetadataRoute } from "next";
import { db } from "@/backend/lib/db";
import { siteUrl } from "@/backend/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, articles] = await Promise.all([
    db.product.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    db.journalArticle.findMany({ where: { isPublished: true }, select: { slug: true, updatedAt: true } }),
  ]);
  const pages = ["", "/our-story", "/collections", "/custom-order", "/gallery", "/testimonials", "/journal", "/contact", "/faq", "/privacy-policy", "/terms"];
  return [
    ...pages.map((p) => ({ url: siteUrl + p })),
    ...products.map((p) => ({ url: `${siteUrl}/products/${p.slug}`, lastModified: p.updatedAt })),
    ...articles.map((a) => ({ url: `${siteUrl}/journal/${a.slug}`, lastModified: a.updatedAt })),
  ];
}
