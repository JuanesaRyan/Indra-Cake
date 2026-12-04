import { db } from "@/backend/lib/db";

export async function productOptions() {
  const products = await db.product.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, basePrice: true, variants: { orderBy: { sortOrder: "asc" }, select: { id: true, name: true, options: { orderBy: { sortOrder: "asc" }, select: { id: true, label: true, priceAdjustment: true } } } } },
  });
  return products;
}
export type ProductOption = Awaited<ReturnType<typeof productOptions>>[number];
