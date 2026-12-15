"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { reviewSchema } from "@/lib/validation";
import type { AuthFormState } from "@/actions/auth";

async function recalculateRating(productId: string) {
  const agg = await prisma.review.aggregate({
    where: { productId, isApproved: true },
    _avg: { rating: true },
    _count: true,
  });

  await prisma.product.update({
    where: { id: productId },
    data: {
      averageRating: agg._avg.rating ?? 0,
      reviewCount: agg._count,
    },
  });
}

export async function submitReview(_prevState: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const user = await getCurrentUser();
  if (!user) redirect("/entrar");

  const validated = reviewSchema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    title: formData.get("title"),
    comment: formData.get("comment"),
  });

  if (!validated.success) {
    return { errors: validated.error.flatten().fieldErrors };
  }

  const { productId, rating, title, comment } = validated.data;

  // One review per customer per product, so ratings can't be stuffed.
  const existing = await prisma.review.findFirst({ where: { productId, userId: user.id }, select: { id: true } });
  if (existing) {
    return { errors: { comment: ["Já avaliou esta peça. Obrigado pela sua opinião!"] } };
  }

  // Reviews stay hidden until an admin approves them in Admin > Avaliações.
  await prisma.review.create({
    data: { productId, userId: user.id, rating, title, comment, isApproved: false },
  });

  await recalculateRating(productId);
  revalidatePath("/admin/avaliacoes");
  revalidatePath("/admin", "layout");

  return { message: "Obrigado! A sua avaliação será publicada depois de revista pela nossa equipa." };
}
