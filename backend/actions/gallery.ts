"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, bool, imageField, int, optStr, str } from "@/backend/lib/admin-action";

export const saveGalleryImage = adminAction(async (fd) => {
  const id = str(fd, "id");
  const url = await imageField(fd, "imageFile", "imageUrl");
  const data = z.object({ url: z.string().min(1, "pilih gambar"), alt: z.string().min(1, "teks alternatif wajib").max(160), caption: z.string().max(200).nullable(), isPublished: z.boolean(), sortOrder: z.number().int() })
    .parse({ url, alt: str(fd, "alt"), caption: optStr(fd, "caption"), isPublished: bool(fd, "isPublished"), sortOrder: int(fd, "sortOrder") });
  if (id) await db.galleryImage.update({ where: { id }, data });
  else await db.galleryImage.create({ data: { ...data, sortOrder: data.sortOrder || (await db.galleryImage.count()) } });
  return id ? "Foto diperbarui." : "Foto ditambahkan.";
});

export const moveGalleryImage = adminAction(async (fd) => {
  const id = str(fd, "id");
  const dir = int(fd, "dir");
  const all = await db.galleryImage.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }], select: { id: true } });
  const i = all.findIndex((g) => g.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= all.length) return "Sudah di ujung.";
  [all[i], all[j]] = [all[j], all[i]];
  await db.$transaction(all.map((g, k) => db.galleryImage.update({ where: { id: g.id }, data: { sortOrder: k } })));
  return "Urutan diperbarui.";
});

export const deleteGalleryImage = adminAction(async (fd) => {
  await db.galleryImage.delete({ where: { id: str(fd, "id") } });
  return "Foto dihapus.";
});
