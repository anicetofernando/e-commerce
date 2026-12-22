import "server-only";
import { MAX_UPLOAD_BYTES, detectImageExtension, saveImages, uploadsAvailable } from "@/lib/uploads";

/**
 * Photos sent with a form (field `images` unless given), checked by their real bytes and
 * stored in `folder`. Returns their URLs, or a message for the customer.
 */
export async function storeFormImages(
  formData: FormData,
  folder: string,
  max: number,
  field = "images",
): Promise<{ urls: string[] } | { error: string }> {
  const files = formData.getAll(field).filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return { urls: [] };
  if (files.length > max) return { error: `Pode enviar no máximo ${max} fotos.` };
  if (!uploadsAvailable()) return { error: "O envio de fotos está indisponível de momento. Envie sem fotos." };

  const images: { bytes: Buffer; ext: string }[] = [];
  for (const file of files) {
    if (file.size > MAX_UPLOAD_BYTES) return { error: `A foto "${file.name}" é demasiado grande.` };
    const bytes = Buffer.from(await file.arrayBuffer());
    const ext = detectImageExtension(bytes);
    if (!ext) return { error: `"${file.name}" não é uma imagem JPG, PNG ou WebP.` };
    images.push({ bytes, ext });
  }
  try {
    return { urls: await saveImages(folder, images) };
  } catch (error) {
    console.error(`[uploads] Falha ao guardar fotos em ${folder}:`, error);
    return { error: "Não foi possível guardar as fotos. Tente novamente ou envie sem fotos." };
  }
}
