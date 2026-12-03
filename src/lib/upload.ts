import "server-only";
import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/avif", "avif"]]);
const MAX_BYTES = 4 * 1024 * 1024;

/** Validates and stores an image. Uses Vercel Blob when connected, local /public/uploads otherwise (dev only). */
export async function storeImage(file: File, folder = "indra-cake"): Promise<string> {
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error("Format gambar harus JPG, PNG, WEBP, atau AVIF.");
  if (file.size > MAX_BYTES) throw new Error("Ukuran gambar maksimal 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(bytes)) throw new Error("File bukan gambar yang valid.");

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${randomUUID()}.${ext}`, bytes, { access: "public", contentType: file.type });
    return blob.url;
  }

  if (process.env.VERCEL) throw new Error("Penyimpanan gambar belum terhubung. Hubungkan Vercel Blob ke proyek ini.");
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), bytes);
  return `/uploads/${name}`;
}

function looksLikeImage(b: Buffer): boolean {
  const hex = b.subarray(0, 12).toString("hex");
  return hex.startsWith("ffd8ff") /* jpg */ || hex.startsWith("89504e47") /* png */ ||
    (hex.startsWith("52494646") && b.subarray(8, 12).toString() === "WEBP") || b.subarray(4, 12).toString().startsWith("ftypavi");
}
