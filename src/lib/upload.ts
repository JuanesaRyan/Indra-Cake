import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ALLOWED = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"], ["image/avif", "avif"]]);
const MAX_BYTES = 4 * 1024 * 1024;

/** Validates and stores an image. Uses Cloudinary when configured, local /public/uploads otherwise (dev only). */
export async function storeImage(file: File, folder = "indra-cake"): Promise<string> {
  const ext = ALLOWED.get(file.type);
  if (!ext) throw new Error("Format gambar harus JPG, PNG, WEBP, atau AVIF.");
  if (file.size > MAX_BYTES) throw new Error("Ukuran gambar maksimal 4 MB.");
  const bytes = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(bytes)) throw new Error("File bukan gambar yang valid.");

  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: apiSecret } = process.env;
  if (cloud && key && apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const signature = createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([bytes], { type: file.type }));
    form.append("api_key", key);
    form.append("timestamp", timestamp);
    form.append("folder", folder);
    form.append("signature", signature);
    const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
    if (!res.ok) throw new Error("Upload ke Cloudinary gagal. Periksa kredensial Cloudinary.");
    return ((await res.json()) as { secure_url: string }).secure_url;
  }

  if (process.env.VERCEL) throw new Error("Penyimpanan gambar belum dikonfigurasi. Isi variabel CLOUDINARY_* di Vercel.");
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
