import { MAX_ALBUM_PHOTOS } from "@/lib/gallery";
import { z } from "zod";
import { EquipmentType, OrderStatus, PaymentMethod, PaymentStatus, Province, ProductCondition, DiscountType } from "@/generated/prisma/client";

export const signupSchema = z.object({
  name: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres."),
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .min(9, "Introduza um número de telefone válido.")
    .optional()
    .or(z.literal("")),
  company: z.string().trim().optional().or(z.literal("")),
  password: z
    .string()
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
    .regex(/[a-zA-Z]/, "A palavra-passe deve conter pelo menos uma letra.")
    .regex(/[0-9]/, "A palavra-passe deve conter pelo menos um número."),
});

export type SignupInput = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
  password: z.string().min(1, "Introduza a sua palavra-passe."),
});

export const adminInviteSchema = signupSchema.pick({ name: true, email: true });

export type LoginInput = z.infer<typeof loginSchema>;

export const requestPasswordResetSchema = z.object({
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
});

export type RequestPasswordResetInput = z.infer<typeof requestPasswordResetSchema>;

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, "A palavra-passe deve ter pelo menos 8 caracteres.")
    .regex(/[a-zA-Z]/, "A palavra-passe deve conter pelo menos uma letra.")
    .regex(/[0-9]/, "A palavra-passe deve conter pelo menos um número."),
});

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Dê um nome a este endereço."),
  recipientName: z.string().trim().min(2, "Introduza o nome do destinatário."),
  phone: z.string().trim().min(9, "Introduza um número de telefone válido."),
  province: z.enum(Province),
  city: z.string().trim().min(2, "Introduza a cidade/distrito."),
  neighborhood: z.string().trim().min(2, "Introduza o bairro."),
  street: z.string().trim().min(2, "Introduza a rua/avenida e número."),
  reference: z.string().trim().optional().or(z.literal("")),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Introduza o seu nome completo."),
  customerEmail: z.email("Introduza um email válido.").trim().toLowerCase(),
  customerPhone: z.string().trim().min(9, "Introduza um número de telefone válido."),
  province: z.enum(Province),
  city: z.string().trim().min(2, "Introduza a cidade/distrito."),
  neighborhood: z.string().trim().min(2, "Introduza o bairro."),
  street: z.string().trim().min(2, "Introduza a rua/avenida e número."),
  reference: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().optional().or(z.literal("")),
  paymentMethod: z.enum(PaymentMethod),
  couponCode: z.string().trim().optional().or(z.literal("")),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const applyCouponSchema = z.object({
  code: z.string().trim().min(1, "Introduza um código."),
});

export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome."),
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
  phone: z.string().trim().optional().or(z.literal("")),
  subject: z.string().trim().min(3, "Introduza um assunto."),
  message: z.string().trim().min(10, "A mensagem deve ter pelo menos 10 caracteres."),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Introduza um título."),
  comment: z.string().trim().min(5, "Escreva um comentário mais detalhado."),
});

export type ReviewInput = z.infer<typeof reviewSchema>;

export const newsletterSchema = z.object({
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
});

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export const adminProductSchema = z.object({
  sku: z.string().trim().min(2, "Introduza a referência (SKU)."),
  name: z.string().trim().min(2, "Introduza o nome do produto."),
  slug: z.string().trim().min(2, "Introduza o slug."),
  shortDescription: z.string().trim().min(5, "Introduza uma descrição curta."),
  description: z.string().trim().min(5, "Introduza a descrição completa."),
  categoryId: z.string().trim().min(1, "Escolha uma categoria."),
  price: z.coerce.number().positive("O preço deve ser maior que zero."),
  compareAtPrice: z.coerce.number().positive().optional().or(z.literal("")),
  condition: z.enum(ProductCondition),
  oemNumber: z.string().trim().optional().or(z.literal("")),
  crossReferenceNumbers: z.string().trim().optional().or(z.literal("")),
  stockQuantity: z.coerce.number().int().min(0, "O stock não pode ser negativo."),
  weightKg: z.coerce.number().positive().optional().or(z.literal("")),
  warrantyMonths: z.coerce.number().int().min(0).optional().or(z.literal("")),
  isFeatured: z.boolean().optional(),
  quoteOnly: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

export type AdminProductInput = z.infer<typeof adminProductSchema>;

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2, "Introduza o nome da categoria."),
  slug: z.string().trim().min(2, "Introduza o slug."),
  description: z.string().trim().optional().or(z.literal("")),
  imageUrl: z.string().trim().optional().or(z.literal("")),
  position: z.coerce.number().int().min(0).optional().or(z.literal("")),
});

export type AdminCategoryInput = z.infer<typeof adminCategorySchema>;

export const adminBrandSchema = z.object({
  name: z.string().trim().min(1, "Introduza o nome da marca."),
  slug: z.string().trim().min(1, "Introduza o slug."),
  origin: z.string().trim().optional().or(z.literal("")),
});

export type AdminBrandInput = z.infer<typeof adminBrandSchema>;

export const adminMachineModelSchema = z.object({
  brandId: z.string().trim().min(1, "Escolha uma marca."),
  name: z.string().trim().min(1, "Introduza o nome do modelo."),
  type: z.enum(EquipmentType),
  yearFrom: z.coerce.number().int().optional().or(z.literal("")),
  yearTo: z.coerce.number().int().optional().or(z.literal("")),
});

export type AdminMachineModelInput = z.infer<typeof adminMachineModelSchema>;

export const adminCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "O código deve ter pelo menos 3 caracteres.")
    .transform((v) => v.toUpperCase()),
  type: z.enum(DiscountType),
  value: z.coerce.number().positive("O valor deve ser maior que zero."),
  minOrderValue: z.coerce.number().positive().optional().or(z.literal("")),
  maxUses: z.coerce.number().int().positive().optional().or(z.literal("")),
  expiresAt: z.string().trim().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export type AdminCouponInput = z.infer<typeof adminCouponSchema>;

export const adminOrderUpdateSchema = z.object({
  status: z.enum(OrderStatus),
  paymentStatus: z.enum(PaymentStatus),
  trackingNumber: z.string().trim().optional().or(z.literal("")),
  carrier: z.string().trim().optional().or(z.literal("")),
});

export type AdminOrderUpdateInput = z.infer<typeof adminOrderUpdateSchema>;

export const adminBlogPostSchema = z.object({
  title: z.string().trim().min(2, "Introduza o título."),
  slug: z.string().trim().min(2, "Introduza o endereço."),
  excerpt: z.string().trim().min(5, "Introduza um resumo."),
  content: z.string().trim().min(20, "Escreva a notícia (pelo menos 20 letras)."),
  coverImageUrl: z.string().trim().min(1, "Introduza a imagem de capa."),
  author: z.string().trim().min(2, "Introduza o autor."),
  category: z.string().trim().max(40, "Máximo 40 caracteres."),
  // From the first hours of the day chosen, so that today's news shows at once.
  publishedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data.").transform((d) => new Date(`${d}T00:00:00Z`)),
});

export type AdminBlogPostInput = z.infer<typeof adminBlogPostSchema>;

export const adminGalleryAlbumSchema = z.object({
  title: z.string().trim().min(2, "Introduza o título.").max(120, "Máximo 120 caracteres."),
  description: z.string().trim().max(1500, "Máximo 1500 caracteres."),
  category: z.string().trim().max(40, "Máximo 40 caracteres."),
  location: z.string().trim().max(80, "Máximo 80 caracteres."),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Escolha a data.").transform((d) => new Date(`${d}T00:00:00Z`)),
  photos: z
    // Only photos and videos the site can show: its own, or the ones uploaded in the panel.
    .array(z.string().regex(/^(\/(?!\/)|https:\/\/res\.cloudinary\.com\/)/, "Envie o ficheiro pelo botão."))
    .min(1, "Escolha pelo menos uma foto ou um vídeo.")
    .max(MAX_ALBUM_PHOTOS, `Cada álbum leva até ${MAX_ALBUM_PHOTOS} fotos e vídeos.`),
  isActive: z.boolean(),
});

export const adminHeroSlideSchema = z.object({
  headlineMain: z.string().trim().min(2, "Introduza o título principal."),
  headlineHighlight: z.string().trim().min(2, "Introduza o destaque do título."),
  description: z.string().trim().min(5, "Introduza a descrição."),
  ctaLabel: z.string().trim().min(2, "Introduza o texto do botão."),
  ctaHref: z.string().trim().min(1, "Introduza o destino do botão."),
  photoUrl: z.string().trim().min(1, "Introduza a URL da imagem."),
  photoAlt: z.string().trim().min(2, "Introduza o texto alternativo da imagem."),
  photoCompact: z.boolean().optional(),
  position: z.coerce.number().int().min(0).optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export type AdminHeroSlideInput = z.infer<typeof adminHeroSlideSchema>;

export const adminPromoBannerSchema = z.object({
  title: z.string().trim().min(2, "Introduza o título."),
  badge: z.string().trim().min(2, "Introduza o selo."),
  description: z.string().trim().min(5, "Introduza a descrição."),
  href: z.string().trim().min(1, "Introduza o destino do banner."),
  icon: z.string().trim().min(1, "Escolha um ícone."),
  gradient: z.string().trim().min(1, "Escolha uma cor."),
  position: z.coerce.number().int().min(0).optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export type AdminPromoBannerInput = z.infer<typeof adminPromoBannerSchema>;

export const adminPartnerLogoSchema = z.object({
  name: z.string().trim().min(1, "Introduza o nome do parceiro."),
  imageUrl: z.string().trim().min(1, "Introduza a URL do logótipo."),
  position: z.coerce.number().int().min(0).optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export type AdminPartnerLogoInput = z.infer<typeof adminPartnerLogoSchema>;

export const businessQuestionnaireSchema = z.object({
  respondentName: z.string().trim().min(2, "Introduza o seu nome."),
  respondentRole: z.string().trim().optional().or(z.literal("")),
  a1: z.string().min(1, "Selecione uma opção."),
  a1Outro: z.string().trim().optional().or(z.literal("")),
  c1: z.string().min(1, "Selecione uma opção."),
  c1Outro: z.string().trim().optional().or(z.literal("")),
  c3: z.string().min(1, "Selecione uma opção."),
  c3Outro: z.string().trim().optional().or(z.literal("")),
  e1: z.string().min(1, "Selecione uma opção."),
  e1Outro: z.string().trim().optional().or(z.literal("")),
  e2: z.string().min(1, "Selecione uma opção."),
  e2Outro: z.string().trim().optional().or(z.literal("")),
  g1: z.string().min(1, "Selecione uma opção."),
  g1Outro: z.string().trim().optional().or(z.literal("")),
  h1: z.string().min(1, "Selecione uma opção."),
  h1Outro: z.string().trim().optional().or(z.literal("")),
  notas: z.string().trim().optional().or(z.literal("")),
});

export type BusinessQuestionnaireInput = z.infer<typeof businessQuestionnaireSchema>;

const socialUrl = z
  .string()
  .trim()
  .max(300)
  .refine((v) => v === "" || /^https:\/\/[^\s]+$/.test(v), "Cole o endereço completo, a começar por https://")
  .optional()
  .or(z.literal(""));

export const adminSiteSettingsSchema = z.object({
  companyName: z.string().trim().min(2, "Introduza o nome da empresa."),
  phonePrimary: z.string().trim().min(6, "Introduza um telefone válido."),
  phoneSecondary: z.string().trim().optional().or(z.literal("")),
  whatsapp: z.string().trim().optional().or(z.literal("")),
  email: z.email("Introduza um email válido.").trim(),
  address: z.string().trim().min(5, "Introduza a morada."),
  hours: z.string().trim().min(5, "Introduza o horário."),
  usdExchangeRate: z.coerce.number().positive("A taxa de câmbio deve ser maior que zero."),
  footerAbout: z.string().trim().max(400, "Máximo 400 caracteres.").optional().or(z.literal("")),
  facebookUrl: socialUrl,
  instagramUrl: socialUrl,
  linkedinUrl: socialUrl,
  youtubeUrl: socialUrl,
  foundedYear: z.coerce
    .number()
    .int("Use o ano completo, por exemplo 2009.")
    .refine((y) => y === 0 || (y >= 1900 && y <= new Date().getFullYear()), "Use o ano completo, por exemplo 2009.")
    .default(0),
  homeStats: z
    .array(
      z.object({
        value: z.coerce.number().int("Use um número inteiro.").min(0, "O número não pode ser negativo.").max(10_000_000),
        suffix: z.string().trim().max(4),
        label: z.string().trim().max(60, "Máximo 60 caracteres."),
        source: z.enum(["", "anos", "empresas", "provincias", "pecas"]).default(""),
        auto: z.boolean().default(false),
      }),
    )
    .max(4)
    .default([]),
});

export type AdminSiteSettingsInput = z.infer<typeof adminSiteSettingsSchema>;

export const quoteRequestSchema = z.object({
  type: z.enum(["VENDA", "ALUGUER", "REPARACAO", "MANUTENCAO", "TRANSPORTE"], "Escolha o tipo de pedido."),
  name: z.string().trim().min(2, "Indique o seu nome.").max(120),
  email: z.email("Introduza um email válido.").trim().toLowerCase(),
  phone: z.string().trim().min(9, "Introduza um número de telefone válido.").max(30),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  taxId: z
    .string()
    .trim()
    .regex(/^\d{9}$/, "O NUIT tem 9 dígitos.")
    .optional()
    .or(z.literal("")),
  province: z.enum(
    ["MAPUTO_CIDADE", "MAPUTO_PROVINCIA", "GAZA", "INHAMBANE", "SOFALA", "MANICA", "TETE", "ZAMBEZIA", "NAMPULA", "CABO_DELGADO", "NIASSA"],
    "Escolha a província.",
  ),
  city: z.string().trim().min(2, "Indique a cidade ou distrito.").max(80),
  address: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().max(3000, "A descrição é demasiado longa.").optional().or(z.literal("")),
  productSlug: z.string().trim().max(200).optional().or(z.literal("")),
});

export const adminQuoteUpdateSchema = z.object({
  status: z.enum(["NOVA", "EM_ANALISE", "RESPONDIDA", "ACEITE", "RECUSADA", "FECHADA"]),
  adminNotes: z.string().trim().max(5000).optional().or(z.literal("")),
});
