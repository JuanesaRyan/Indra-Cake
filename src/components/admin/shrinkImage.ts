// Phone photos are often 3–8 MB (or HEIC); Vercel caps a request at 4.5 MB, so resize in the browser first.
const MAX_SIDE = 2000;
const KEEP_AS_IS = 1_000_000;
const SAFE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export async function shrinkImage(file: File): Promise<File> {
  if (!file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) return file;
  if (file.size <= KEEP_AS_IS && SAFE_TYPES.includes(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // server still validates type and size
  }
}

/** Copies the form data, shrinking every attached photo. */
export async function shrinkFormImages(fd: FormData): Promise<FormData> {
  const out = new FormData();
  for (const [key, value] of fd.entries()) {
    out.append(key, value instanceof File && value.size > 0 ? await shrinkImage(value) : value);
  }
  return out;
}
