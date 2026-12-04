"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, bool, int, str } from "@/backend/lib/admin-action";

export const saveFaq = adminAction(async (fd) => {
  const id = str(fd, "id");
  const data = z.object({ question: z.string().min(1, "pertanyaan wajib").max(200), answer: z.string().min(1, "jawaban wajib").max(2000), isPublished: z.boolean(), sortOrder: z.number().int() })
    .parse({ question: str(fd, "question"), answer: str(fd, "answer"), isPublished: bool(fd, "isPublished"), sortOrder: int(fd, "sortOrder") });
  if (id) await db.faq.update({ where: { id }, data });
  else await db.faq.create({ data });
  return id ? "FAQ diperbarui." : "FAQ ditambahkan.";
});
export const deleteFaq = adminAction(async (fd) => { await db.faq.delete({ where: { id: str(fd, "id") } }); return "FAQ dihapus."; });
