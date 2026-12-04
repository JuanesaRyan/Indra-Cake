"use server";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { db } from "@/backend/lib/db";
import { hashPassword } from "@/backend/lib/auth";
import { adminAction, imageField, int, optStr, str } from "@/backend/lib/admin-action";
import { normalizeWhatsapp } from "@/backend/lib/po";

const t = (max: number) => z.string().min(1, "wajib diisi").max(max);

export const saveSettings = adminAction(async (fd) => {
  const current = await db.businessSettings.findUniqueOrThrow({ where: { id: 1 } });
  const data = z.object({
    businessName: t(80), logoUrl: t(500), whatsappNumber: z.string().regex(/^62\d{8,13}$/, "format 62812…"), address: t(300),
    instagramUrl: z.string().url().nullable(), mapsUrl: z.string().url().nullable(), mapsEmbedQuery: z.string().max(300).nullable(),
    serviceCoverage: t(500), footerDescription: t(300),
    poMinLeadDays: z.number().int().min(0).max(60), poRecommendedDays: z.number().int().min(0).max(120), poMaxLeadDays: z.number().int().min(1).max(365), strikePercent: z.number().int().min(0).max(300),
    dpPolicy: t(2000), paymentInstructions: t(2000), deliveryInfo: t(2000), privacyPolicy: t(20000), termsContent: t(20000),
  }).refine((d) => d.poMaxLeadDays > d.poMinLeadDays, { message: "batas maksimum harus lebih besar dari batas minimum", path: ["poMaxLeadDays"] })
    .parse({
      businessName: str(fd, "businessName"), logoUrl: (await imageField(fd, "logoFile", "logoUrl")) ?? current.logoUrl,
      whatsappNumber: normalizeWhatsapp(str(fd, "whatsappNumber")), address: str(fd, "address"),
      instagramUrl: optStr(fd, "instagramUrl"), mapsUrl: optStr(fd, "mapsUrl"), mapsEmbedQuery: optStr(fd, "mapsEmbedQuery"),
      serviceCoverage: str(fd, "serviceCoverage"), footerDescription: str(fd, "footerDescription"),
      poMinLeadDays: int(fd, "poMinLeadDays", 3), poRecommendedDays: int(fd, "poRecommendedDays", 7), poMaxLeadDays: int(fd, "poMaxLeadDays", 60), strikePercent: int(fd, "strikePercent", 25),
      dpPolicy: str(fd, "dpPolicy"), paymentInstructions: str(fd, "paymentInstructions"), deliveryInfo: str(fd, "deliveryInfo"),
      privacyPolicy: str(fd, "privacyPolicy"), termsContent: str(fd, "termsContent"),
    });
  await db.businessSettings.update({ where: { id: 1 }, data });
  return "Pengaturan disimpan.";
}, { ownerOnly: true });

export const changePassword = adminAction(async (fd, session) => {
  const { current, next } = z.object({ current: z.string().min(1, "isi kata sandi lama"), next: z.string().min(10, "minimal 10 karakter").max(200) })
    .parse({ current: String(fd.get("current") ?? ""), next: String(fd.get("next") ?? "") });
  const user = await db.adminUser.findUniqueOrThrow({ where: { id: session.id } });
  if (!(await bcrypt.compare(current, user.passwordHash))) throw new Error("Kata sandi lama salah.");
  await db.adminUser.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(next) } });
  return "Kata sandi diganti.";
});
