"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, verifyCredentials } from "@/backend/lib/auth";
import { rateLimit } from "@/backend/lib/rate-limit";

const schema = z.object({ email: z.string().email().max(120), password: z.string().min(1).max(200) });

export async function login(_prev: { error?: string } | null, fd: FormData) {
  const parsed = schema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!parsed.success) return { error: "Masukkan email dan kata sandi yang valid." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000) || !rateLimit(`login:${parsed.data.email}`, 5, 15 * 60_000))
    return { error: "Terlalu banyak percobaan. Coba lagi dalam 15 menit." };
  const user = await verifyCredentials(parsed.data.email, parsed.data.password);
  if (!user) return { error: "Email atau kata sandi salah." };
  await createSession({ id: user.id, email: user.email, name: user.name, role: user.role });
  redirect("/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}
