import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const MAX_UPLOAD_BYTES = 3 * 1024 * 1024;

const IMAGE_SIGNATURES: { ext: string; test: (b: Buffer) => boolean }[] = [
  { ext: "jpg", test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: "png", test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { ext: "webp", test: (b) => b.subarray(0, 4).toString("ascii") === "RIFF" && b.subarray(8, 12).toString("ascii") === "WEBP" },
];

/** The file's real image type from its first bytes (never trusting the name or browser), or null. */
export function detectImageExtension(bytes: Buffer): string | null {
  return IMAGE_SIGNATURES.find((s) => s.test(bytes))?.ext ?? null;
}

function cloudinaryConfig() {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const key = process.env.CLOUDINARY_API_KEY?.trim();
  const secret = process.env.CLOUDINARY_API_SECRET?.trim();
  return cloud && key && secret ? { cloud, key, secret } : null;
}

/** Whether uploaded photos can be stored right now (Cloudinary, or the local folder in development). */
export function uploadsAvailable() {
  return Boolean(cloudinaryConfig()) || process.env.NODE_ENV !== "production";
}

/** Cloudinary signature: SHA-1 of the sorted parameters followed by the API secret. */
export function cloudinarySignature(params: Record<string, string>, secret: string) {
  const query = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(query + secret).digest("hex");
}

/** What the browser needs to send one video straight to Cloudinary, or null without its settings. The secret stays here. */
export function signVideoUpload(folder: string, copies: string) {
  const cfg = cloudinaryConfig();
  if (!cfg) return null;
  const params = {
    allowed_formats: "mp4,mov,webm",
    eager: copies,
    eager_async: "true",
    folder: `albimaq/${folder}/${new Date().toISOString().slice(0, 7)}`,
    public_id: randomBytes(12).toString("hex"),
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  return {
    url: `https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloud)}/video/upload`,
    fields: { ...params, api_key: cfg.key, signature: cloudinarySignature(params, cfg.secret) } as Record<string, string>,
  };
}

/**
 * Stores images in `folder` and returns their public URLs. In production
 * they go to Cloudinary with a signed upload (CLOUDINARY_* settings; the
 * secret never leaves the server); in development, to public/uploads.
 */
export async function saveImages(folder: string, files: { bytes: Buffer; ext: string }[]): Promise<string[]> {
  if (files.length === 0) return [];
  const month = new Date().toISOString().slice(0, 7);
  const ids = files.map(() => randomBytes(12).toString("hex"));

  const cfg = cloudinaryConfig();
  if (cfg) {
    const urls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      const params = {
        folder: `albimaq/${folder}/${month}`,
        public_id: ids[i],
        timestamp: String(Math.floor(Date.now() / 1000)),
      };
      const form = new FormData();
      for (const [k, v] of Object.entries(params)) form.append(k, v);
      form.append("api_key", cfg.key);
      form.append("signature", cloudinarySignature(params, cfg.secret));
      form.append("file", new Blob([new Uint8Array(files[i].bytes)]), `${ids[i]}.${files[i].ext}`);
      const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloud)}/image/upload`, {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(30_000),
      });
      const data = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
      if (!res.ok || !data.secure_url) throw new Error(`Cloudinary upload failed (${res.status}): ${data.error?.message ?? "unknown"}`);
      urls.push(data.secure_url);
    }
    return urls;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Image uploads are not configured (CLOUDINARY_*).");
  }
  const names = files.map((f, i) => `${month}/${ids[i]}.${f.ext}`);
  const root = path.join(process.cwd(), "public", "uploads", folder);
  for (let i = 0; i < files.length; i++) {
    const target = path.join(root, names[i]);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, files[i].bytes);
  }
  return names.map((n) => `/uploads/${folder}/${n}`);
}
