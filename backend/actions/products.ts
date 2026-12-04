"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { requireAdmin } from "@/backend/lib/auth";
import { adminAction, slugify } from "@/backend/lib/admin-action";
import { storeImage } from "@/backend/lib/upload";
import { revalidatePath } from "next/cache";

const option = z.object({ label: z.string().trim().min(1, "label opsi wajib").max(80), priceAdjustment: z.number().int(), isAvailable: z.boolean() });
const variant = z.object({
  name: z.string().trim().min(1, "nama variasi wajib").max(60),
  type: z.enum(["SIZE", "PACKAGING", "COLOR", "TOPPING", "FLAVOR", "CUSTOM"]),
  isRequired: z.boolean(),
  options: z.array(option).min(1, "variasi butuh minimal satu opsi"),
});
const schema = z.object({
  name: z.string().trim().min(1, "wajib diisi").max(120),
  slug: z.string().trim().max(80),
  shortDescription: z.string().trim().min(1, "wajib diisi").max(200),
  description: z.string().trim().min(1, "wajib diisi").max(5000),
  basePrice: z.number().int().min(0),
  categoryId: z.string().min(1, "pilih kategori"),
  isAvailable: z.boolean(), isActive: z.boolean(), isFeatured: z.boolean(),
  featureTag: z.enum(["BEST_SELLER", "SIGNATURE", "SEASONAL", "NEW_ARRIVAL"]).nullable(),
  preOrderNote: z.string().trim().max(300).nullable(),
  sortOrder: z.number().int(),
  variants: z.array(variant),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string().trim().max(160) })),
});

async function parse(fd: FormData) {
  const data = schema.parse(JSON.parse(String(fd.get("payload"))));
  const uploads = fd.getAll("newImages").filter((f): f is File => f instanceof File && f.size > 0);
  const uploaded = await Promise.all(uploads.map((f) => storeImage(f)));
  const images = [...data.images, ...uploaded.map((url) => ({ url, alt: data.name }))].map((img, i) => ({ url: img.url, alt: img.alt || data.name, sortOrder: i }));
  const variants = data.variants.map((v, i) => ({
    name: v.name, type: v.type, isRequired: v.isRequired, sortOrder: i,
    options: { create: v.options.map((o, j) => ({ ...o, sortOrder: j })) },
  }));
  const { variants: _variants, images: _images, ...fields } = data; // eslint-disable-line @typescript-eslint/no-unused-vars
  return { fields: { ...fields, slug: slugify(data.slug || data.name) }, images, variants };
}

export const createProduct = adminAction(async (fd) => {
  const { fields, images, variants } = await parse(fd);
  const p = await db.product.create({ data: { ...fields, images: { create: images }, variants: { create: variants } } });
  redirect(`/admin/products/${p.id}?saved=1`);
});

export const updateProduct = adminAction(async (fd) => {
  const id = String(fd.get("id"));
  const { fields, images, variants } = await parse(fd);
  // Variants and images are replaced as a set; order history keeps its own snapshots.
  await db.$transaction([
    db.productVariant.deleteMany({ where: { productId: id } }),
    db.productImage.deleteMany({ where: { productId: id } }),
    db.product.update({ where: { id }, data: { ...fields, images: { create: images }, variants: { create: variants } } }),
  ]);
  return "Produk diperbarui.";
});

export async function deleteProduct(id: string) {
  await requireAdmin();
  await db.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}
