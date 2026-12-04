import "server-only";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { db } from "./db";
import { scoreMatch } from "./search";

export const getSettings = cache(() => db.businessSettings.findUniqueOrThrow({ where: { id: 1 } }));
export const getHomepage = cache(() => db.homepageContent.findUniqueOrThrow({ where: { id: 1 } }));

export const getCategories = cache(() =>
  db.productCategory.findMany({ orderBy: { sortOrder: "asc" }, include: { _count: { select: { products: { where: { isActive: true } } } } } }),
);

const cardInclude = {
  category: { select: { name: true, slug: true } },
  images: { orderBy: { sortOrder: "asc" }, take: 2 },
  variants: { include: { options: { where: { isAvailable: true } } } },
} satisfies Prisma.ProductInclude;

export type ProductCardData = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

export async function getProducts(opts: { category?: string; q?: string; featured?: boolean } = {}) {
  const products = await db.product.findMany({
    where: {
      isActive: true,
      ...(opts.featured ? { isFeatured: true } : {}),
      ...(opts.category ? { category: { slug: opts.category } } : {}),
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    include: cardInclude,
  });
  if (!opts.q?.trim()) return products;
  // shortcut: matching runs in memory over the whole catalog; fine for dozens of products, move to Postgres full-text past a few thousand.
  return products
    .map((p) => ({ p, score: scoreMatch(opts.q!, { name: p.name, text: `${p.shortDescription} ${p.description} ${p.category.name}` }) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

export const getProduct = cache((slug: string) =>
  db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sortOrder: "asc" } },
      variants: { orderBy: { sortOrder: "asc" }, include: { options: { orderBy: { sortOrder: "asc" } } } },
    },
  }),
);

/** Lowest and highest price a customer can pick, from base price + required option adjustments. */
export function priceRange(p: { basePrice: number; variants: { isRequired?: boolean; options: { priceAdjustment: number }[] }[] }) {
  let min = p.basePrice, max = p.basePrice;
  for (const v of p.variants) {
    if (!v.options.length) continue;
    const adj = v.options.map((o) => o.priceAdjustment);
    if (v.isRequired !== false) min += Math.min(...adj);
    max += Math.max(0, ...adj);
  }
  return { min, max };
}

export const getGallery = () => db.galleryImage.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } });
export const getTestimonials = () => db.testimonial.findMany({ where: { isPublished: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
export const getFaqs = () => db.faq.findMany({ where: { isPublished: true }, orderBy: { sortOrder: "asc" } });
export const getArticles = (take?: number) =>
  db.journalArticle.findMany({ where: { isPublished: true }, orderBy: { publishedAt: "desc" }, take });
export const getArticle = cache((slug: string) => db.journalArticle.findFirst({ where: { slug, isPublished: true } }));
