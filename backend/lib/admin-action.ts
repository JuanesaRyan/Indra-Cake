import "server-only";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { requireAdmin, type AdminSession } from "./auth";
import { storeImage } from "./upload";

export type ActionState = { ok?: string; error?: string } | null;

/** Wraps an admin server action: checks the session, maps validation errors to messages, refreshes public pages. */
export function adminAction(
  fn: (fd: FormData, session: AdminSession) => Promise<string | void>,
  opts: { ownerOnly?: boolean } = {},
) {
  return async (_prev: ActionState, fd: FormData): Promise<ActionState> => {
    try {
      const session = await requireAdmin(opts.ownerOnly ? "OWNER" : undefined);
      const ok = await fn(fd, session);
      revalidatePath("/", "layout");
      return { ok: ok || "Tersimpan." };
    } catch (e) {
      unstable_rethrow(e);
      if (e instanceof ZodError) return { error: e.issues.map((i) => `${i.path.join(".") || "Data"}: ${i.message}`).join(" · ") };
      if (e instanceof Error && "code" in e && (e as { code?: string }).code === "P2002") return { error: "Slug atau data unik sudah dipakai. Gunakan nilai lain." };
      if (e instanceof Error && "code" in e && (e as { code?: string }).code === "P2003") return { error: "Data masih dipakai di tempat lain, jadi tidak bisa dihapus." };
      console.error(e);
      return { error: e instanceof Error ? e.message : "Terjadi kesalahan. Coba lagi." };
    }
  };
}

export const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
export const optStr = (fd: FormData, k: string) => str(fd, k) || null;
export const bool = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "true";
export const int = (fd: FormData, k: string, fallback = 0) => {
  const n = Number(str(fd, k).replace(/[^\d-]/g, ""));
  return Number.isFinite(n) && str(fd, k) !== "" ? Math.trunc(n) : fallback;
};

/** Uploaded file wins over the URL field; returns the existing URL when neither changed. */
export async function imageField(fd: FormData, fileKey: string, urlKey: string): Promise<string | null> {
  const file = fd.get(fileKey);
  if (file instanceof File && file.size > 0) return storeImage(file);
  return optStr(fd, urlKey);
}

export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
}
