"use server";
import { z } from "zod";
import { db } from "@/backend/lib/db";
import { hashPassword } from "@/backend/lib/auth";
import { adminAction, str } from "@/backend/lib/admin-action";

export const createAdmin = adminAction(async (fd) => {
  const d = z.object({ name: z.string().min(1).max(80), email: z.string().email(), password: z.string().min(10, "minimal 10 karakter").max(200), role: z.enum(["OWNER", "STAFF"]) })
    .parse({ name: str(fd, "name"), email: str(fd, "email").toLowerCase(), password: String(fd.get("password") ?? ""), role: str(fd, "role") });
  await db.adminUser.create({ data: { name: d.name, email: d.email, role: d.role, passwordHash: await hashPassword(d.password) } });
  return "Akun dibuat. Berikan kata sandinya secara langsung, bukan lewat situs.";
}, { ownerOnly: true });

export const deleteAdmin = adminAction(async (fd, session) => {
  const id = str(fd, "id");
  if (id === session.id) throw new Error("Tidak bisa menghapus akun sendiri.");
  await db.adminUser.delete({ where: { id } });
  return "Akun dihapus.";
}, { ownerOnly: true });
