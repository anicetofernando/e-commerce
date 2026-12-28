"use server";

import { requireAdmin } from "@/lib/auth";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { VIDEO_COPIES } from "@/lib/gallery";
import { detectImageExtension, saveImages, signVideoUpload } from "@/lib/uploads";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"];

/** Permission to send one video of the gallery from the browser. */
export async function signGalleryVideo(): Promise<{ url: string; fields: Record<string, string> } | { error: string }> {
  await requireAdmin();
  return signVideoUpload("galeria", VIDEO_COPIES) ?? { error: "O envio de vídeos está indisponível de momento." };
}

export async function uploadAdminImage(folder: string, formData: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Nenhum ficheiro selecionado." };
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    return { error: "Formato não suportado. Use JPG, PNG, WEBP, GIF ou SVG." };
  }
  if (file.size > MAX_SIZE_BYTES) {
    return { error: "A imagem não pode exceder 5MB." };
  }

  try {
    // On a developer's computer without Cloudinary, photos stay in public/uploads.
    if (!process.env.CLOUDINARY_CLOUD_NAME && process.env.NODE_ENV !== "production") {
      const bytes = Buffer.from(await file.arrayBuffer());
      const ext = detectImageExtension(bytes);
      return ext ? { url: (await saveImages(folder, [{ bytes, ext }]))[0] } : { error: "Use uma foto JPG, PNG ou WebP." };
    }
    const { url } = await uploadImageToCloudinary(file, folder);
    return { url };
  } catch {
    return { error: "Falha ao enviar a imagem. Tente novamente." };
  }
}
