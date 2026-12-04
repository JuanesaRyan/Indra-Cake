"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, imageField, int, optStr, slugify, str } from "@/backend/lib/admin-action";

const schema = z.object({ name: z.string().min(1, "nama wajib").max(80), slug: z.string().min(1).max(80), description: z.string().max(300).nullable(), imageUrl: z.string().nullable(), sortOrder: z.number().int() });

async function parse(fd: FormData) {
  return schema.parse({ name: str(fd, "name"), slug: slugify(str(fd, "slug") || str(fd, "name")), description: optStr(fd, "description"), imageUrl: await imageField(fd, "imageFile", "imageUrl"), sortOrder: int(fd, "sortOrder") });
}
export const saveCategory = adminAction(async (fd) => {
  const id = str(fd, "id");
  const data = await parse(fd);
  if (id) await db.productCategory.update({ where: { id }, data });
  else await db.productCategory.create({ data });
  return id ? "Kategori diperbarui." : "Kategori ditambahkan.";
});
export const deleteCategory = adminAction(async (fd) => {
  const id = str(fd, "id");
  if (await db.product.count({ where: { categoryId: id } })) throw new Error("Kategori masih berisi produk. Pindahkan produknya dulu.");
  await db.productCategory.delete({ where: { id } });
  return "Kategori dihapus.";
});
