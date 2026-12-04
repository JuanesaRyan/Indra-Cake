"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { adminAction, bool, imageField, optStr, str } from "@/backend/lib/admin-action";

const text = (max: number) => z.string().min(1, "wajib diisi").max(max);

export const saveHomepage = adminAction(async (fd) => {
  const current = await db.homepageContent.findUniqueOrThrow({ where: { id: 1 } });
  const img = async (k: "hero" | "intro" | "philosophy" | "customOrder", fallback: string) => (await imageField(fd, `${k}File`, `${k}Url`)) ?? fallback;
  const data = z.object({
    announcement: z.string().max(200).nullable(), announcementActive: z.boolean(),
    heroHeadline: text(120), heroDescription: text(300), heroImageUrl: text(500),
    introHeading: text(160), introBody: text(3000), introImageUrl: text(500),
    philosophyHeading: text(160), philosophyBody: text(3000), philosophyImageUrl: text(500),
    customOrderHeading: text(160), customOrderBody: text(2000), customOrderImageUrl: text(500),
    storyBody: text(10000),
  }).parse({
    announcement: optStr(fd, "announcement"), announcementActive: bool(fd, "announcementActive"),
    heroHeadline: str(fd, "heroHeadline"), heroDescription: str(fd, "heroDescription"), heroImageUrl: await img("hero", current.heroImageUrl),
    introHeading: str(fd, "introHeading"), introBody: str(fd, "introBody"), introImageUrl: await img("intro", current.introImageUrl),
    philosophyHeading: str(fd, "philosophyHeading"), philosophyBody: str(fd, "philosophyBody"), philosophyImageUrl: await img("philosophy", current.philosophyImageUrl),
    customOrderHeading: str(fd, "customOrderHeading"), customOrderBody: str(fd, "customOrderBody"), customOrderImageUrl: await img("customOrder", current.customOrderImageUrl),
    storyBody: str(fd, "storyBody"),
  });
  await db.homepageContent.update({ where: { id: 1 }, data });
  return "Konten beranda diperbarui.";
});
