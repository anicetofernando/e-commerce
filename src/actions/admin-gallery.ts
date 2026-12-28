"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { adminGalleryAlbumSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";

/** Creates an album, or saves the one with `id`. */
export async function saveGalleryAlbum(id: string | null, _prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  await requireAdmin();
  const validated = adminGalleryAlbumSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    category: formData.get("category") ?? "",
    location: formData.get("location") ?? "",
    eventDate: formData.get("eventDate"),
    photos: formData.getAll("photos"),
    isActive: formData.get("isActive") === "on",
  });
  if (!validated.success) return { errors: validated.error.flatten().fieldErrors };

  if (id) await prisma.galleryAlbum.update({ where: { id }, data: validated.data });
  else await prisma.galleryAlbum.create({ data: validated.data });

  revalidatePath("/admin/galeria");
  revalidatePath("/galeria");
  return { message: id ? "Álbum guardado." : "Álbum publicado." };
}

export async function deleteGalleryAlbum(id: string) {
  await requireAdmin();
  await prisma.galleryAlbum.delete({ where: { id } });
  revalidatePath("/admin/galeria");
  revalidatePath("/galeria");
}
