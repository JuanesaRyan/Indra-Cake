"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, bool, int, optStr, str } from "@/backend/lib/admin-action";

export const saveTestimonial = adminAction(async (fd) => {
  const id = str(fd, "id");
  const rating = int(fd, "rating", 0);
  const data = z.object({ customerName: z.string().min(1, "nama wajib").max(80), content: z.string().min(1, "isi wajib").max(1000), productName: z.string().max(80).nullable(), rating: z.number().int().min(1).max(5).nullable(), isPublished: z.boolean(), sortOrder: z.number().int() })
    .parse({ customerName: str(fd, "customerName"), content: str(fd, "content"), productName: optStr(fd, "productName"), rating: rating || null, isPublished: bool(fd, "isPublished"), sortOrder: int(fd, "sortOrder") });
  if (id) await db.testimonial.update({ where: { id }, data });
  else await db.testimonial.create({ data });
  return id ? "Testimoni diperbarui." : "Testimoni ditambahkan.";
});
export const deleteTestimonial = adminAction(async (fd) => { await db.testimonial.delete({ where: { id: str(fd, "id") } }); return "Testimoni dihapus."; });
