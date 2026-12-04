"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, bool, imageField, optStr, slugify, str } from "@/backend/lib/admin-action";

async function parse(fd: FormData) {
  const data = z.object({
    title: z.string().min(1, "judul wajib").max(160), slug: z.string().min(1).max(80), excerpt: z.string().min(1, "ringkasan wajib").max(300),
    content: z.string().min(1, "isi wajib").max(50000), coverImageUrl: z.string().nullable(), isPublished: z.boolean(),
    seoTitle: z.string().max(70).nullable(), seoDescription: z.string().max(170).nullable(), publishedAt: z.string().nullable(),
  }).parse({
    title: str(fd, "title"), slug: slugify(str(fd, "slug") || str(fd, "title")), excerpt: str(fd, "excerpt"), content: str(fd, "content"),
    coverImageUrl: await imageField(fd, "coverFile", "coverUrl"), isPublished: bool(fd, "isPublished"),
    seoTitle: optStr(fd, "seoTitle"), seoDescription: optStr(fd, "seoDescription"), publishedAt: optStr(fd, "publishedAt"),
  });
  const publishedAt = data.publishedAt ? new Date(data.publishedAt) : data.isPublished ? new Date() : null;
  return { ...data, publishedAt };
}

export const createArticle = adminAction(async (fd) => {
  const a = await db.journalArticle.create({ data: await parse(fd) });
  redirect(`/admin/journal/${a.id}?saved=1`);
});
export const updateArticle = adminAction(async (fd) => {
  await db.journalArticle.update({ where: { id: str(fd, "id") }, data: await parse(fd) });
  return "Artikel diperbarui.";
});
export const deleteArticle = adminAction(async (fd) => {
  await db.journalArticle.delete({ where: { id: str(fd, "id") } });
  redirect("/admin/journal");
});
