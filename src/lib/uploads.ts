import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { Client } from "basic-ftp";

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

function ftpConfigured() {
  return Boolean(process.env.FTP_HOST && process.env.FTP_USER && process.env.FTP_PASS && process.env.UPLOADS_PUBLIC_URL);
}

/** Whether uploaded photos can be stored right now (cPanel FTP, or the local folder in development). */
export function uploadsAvailable() {
  return ftpConfigured() || process.env.NODE_ENV !== "production";
}

/**
 * Stores images in `folder` and returns their public URLs. In production
 * they go to the company's cPanel hosting over FTPS (FTP_* settings, served
 * from UPLOADS_PUBLIC_URL); in development, to public/uploads.
 */
export async function saveImages(folder: string, files: { bytes: Buffer; ext: string }[]): Promise<string[]> {
  if (files.length === 0) return [];
  const month = new Date().toISOString().slice(0, 7);
  const names = files.map((f) => `${month}/${randomBytes(12).toString("hex")}.${f.ext}`);

  if (ftpConfigured()) {
    const client = new Client(20_000);
    try {
      await client.access({
        host: process.env.FTP_HOST!,
        port: Number(process.env.FTP_PORT) || 21,
        user: process.env.FTP_USER!,
        password: process.env.FTP_PASS!,
        secure: process.env.FTP_SECURE !== "false",
      });
      const base = (process.env.FTP_DIR || "/").replace(/\/$/, "");
      for (let i = 0; i < files.length; i++) {
        const remote = `${base}/${folder}/${names[i]}`;
        await client.ensureDir(path.posix.dirname(remote));
        await client.cd("/");
        await client.uploadFrom(Readable.from(files[i].bytes), remote);
      }
    } finally {
      client.close();
    }
    const publicBase = process.env.UPLOADS_PUBLIC_URL!.replace(/\/$/, "");
    return names.map((n) => `${publicBase}/${folder}/${n}`);
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("Image uploads are not configured (FTP_* / UPLOADS_PUBLIC_URL).");
  }
  const root = path.join(process.cwd(), "public", "uploads", folder);
  for (let i = 0; i < files.length; i++) {
    const target = path.join(root, names[i]);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, files[i].bytes);
  }
  return names.map((n) => `/uploads/${folder}/${n}`);
}
