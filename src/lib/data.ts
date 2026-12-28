import "server-only";
import { DEFAULT_PARTNERS } from "@/lib/default-partners";
import { prisma } from "@/lib/db";
import { remembered } from "@/lib/site-cache";
import { findProductIds } from "@/lib/product-search";
import { CONTACT_INFO } from "@/lib/constants";
import { DEFAULT_HOME_CONTENT, readHomeContent } from "@/lib/home-content";
import { DEFAULT_PAGES_CONTENT, readPagesContent } from "@/lib/pages-content";
import { DEFAULT_FOOTER_ABOUT, DEFAULT_HOME_STATS, readHomeStats } from "@/lib/site-content";
import { readTheme } from "@/lib/theme";
import { readServicesContent } from "@/lib/services-content";
import { countCompanies, yearsSince, type SystemFigures } from "@/lib/site-content";
import type { ProductCardData, CategoryNavData } from "@/lib/types";
import type { Prisma, ProductCondition } from "@/generated/prisma/client";

const PAGE_SIZE = 12;

function toCardData(
  product: Prisma.ProductGetPayload<{
    include: {
      images: { take: 1 };
      category: true;
      compatibility: { include: { machineModel: { include: { brand: true } } } };
    };
  }>,
): ProductCardData {
  const brands = new Map<string, { name: string; slug: string }>();
  for (const c of product.compatibility) {
    brands.set(c.machineModel.brand.slug, { name: c.machineModel.brand.name, slug: c.machineModel.brand.slug });
  }

  return {
    id: product.id,
    sku: product.sku,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    currency: product.currency,
    condition: product.condition,
    stockQuantity: product.stockQuantity,
    averageRating: Number(product.averageRating),
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    quoteOnly: product.quoteOnly,
    image: product.images[0] ? { url: product.images[0].url, alt: product.images[0].alt } : null,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    brands: Array.from(brands.values()),
  };
}

const cardInclude = {
  images: { take: 1 as const, orderBy: { position: "asc" as const } },
  category: true,
  compatibility: { include: { machineModel: { include: { brand: true } } } },
} satisfies Prisma.ProductInclude;

export const getCategories = remembered("getCategories", async function getCategories(): Promise<CategoryNavData[]> {
  const categories = await prisma.category.findMany({
    orderBy: { position: "asc" },
    include: { _count: { select: { products: { where: { isActive: true } } } } },
  });

  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    productCount: c._count.products,
  }));
});

export async function getCategoryBySlug(slug: string) {
  return prisma.category.findUnique({ where: { slug } });
}

/** Parts in one condition (new, reconditioned, used), featured ones first. */
export const getProductsByCondition = remembered("getProductsByCondition", async function getProductsByCondition(condition: ProductCondition, limit: number = 8): Promise<ProductCardData[]> {
  const products = await prisma.product.findMany({
    where: { condition, isActive: true },
    include: cardInclude,
    take: limit,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
  });
  return await toCards(products);
});

export type ProductFilters = {
  q?: string;
  category?: string;
  brand?: string;
  machineModelId?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: string;
  sort?: "relevancia" | "preco-asc" | "preco-desc" | "recentes" | "avaliacao";
  page?: number;
};

/** The catalogue as listed. Typed searches and price ranges have endless variants, so only the rest is remembered. */
export function searchProducts(filters: ProductFilters) {
  const { q, minPrice, maxPrice } = filters;
  return q || minPrice || maxPrice ? readProducts(filters) : listProducts(filters);
}
const listProducts = remembered("listProducts", (filters: ProductFilters) => readProducts(filters));

async function readProducts(filters: ProductFilters) {
  const page = Math.max(1, filters.page ?? 1);

  const where: Prisma.ProductWhereInput = {
    isActive: true,
  };

  const found = filters.q ? await findProductIds(filters.q) : null;
  if (found) {
    where.id = { in: found };
  }

  if (filters.category) {
    where.category = { slug: filters.category };
  }

  if (filters.condition) {
    where.condition = filters.condition as Prisma.EnumProductConditionFilter["equals"];
  }

  if (filters.minPrice || filters.maxPrice) {
    where.price = {
      ...(filters.minPrice ? { gte: filters.minPrice } : {}),
      ...(filters.maxPrice ? { lte: filters.maxPrice } : {}),
    };
  }

  if (filters.brand || filters.machineModelId) {
    where.compatibility = {
      some: {
        machineModel: {
          ...(filters.brand ? { brand: { slug: filters.brand } } : {}),
          ...(filters.machineModelId ? { id: filters.machineModelId } : {}),
        },
      },
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filters.sort === "preco-asc"
      ? { price: "asc" }
      : filters.sort === "preco-desc"
        ? { price: "desc" }
        : filters.sort === "avaliacao"
          ? { averageRating: "desc" }
          : filters.sort === "recentes"
            ? { createdAt: "desc" }
            : { isFeatured: "desc" };

  const paging = { skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE };
  // A search with no other order chosen shows the best matches first.
  if (found && (!filters.sort || filters.sort === "relevancia")) {
    const kept = new Set((await prisma.product.findMany({ where, select: { id: true } })).map((p) => p.id));
    const ids = found.filter((id) => kept.has(id));
    const shown = ids.slice(paging.skip, paging.skip + paging.take);
    const products = await prisma.product.findMany({ where: { id: { in: shown } }, include: cardInclude });
    products.sort((a, b) => shown.indexOf(a.id) - shown.indexOf(b.id));
    return {
      products: await toCards(products),
      total: ids.length,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(ids.length / PAGE_SIZE)),
    };
  }

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, include: cardInclude, orderBy, ...paging }),
  ]);

  return {
    products: await toCards(products),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export const getProductBySlug = remembered("getProductBySlug", async function getProductBySlug(slug: string) {
  const product = await prisma.product.findFirst({
    // Switched off in the panel, a product leaves the website altogether.
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { position: "asc" } },
      specs: { orderBy: { position: "asc" } },
      compatibility: { include: { machineModel: { include: { brand: true } } } },
      reviews: {
        where: { isApproved: true },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true } } },
      },
    },
  });

  if (!product) return null;

  return {
    ...product,
    price: Number(product.price),
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    weightKg: product.weightKg ? Number(product.weightKg) : null,
    averageRating: Number(product.averageRating),
  };
});

export const getRelatedProducts = remembered("getRelatedProducts", async function getRelatedProducts(categoryId: string, excludeId: string, limit: number = 4) {
  const products = await prisma.product.findMany({
    where: { categoryId, isActive: true, id: { not: excludeId } },
    include: cardInclude,
    take: limit,
    orderBy: { isFeatured: "desc" },
  });
  return await toCards(products);
});

/** Names and logos for the strip on the home page. */
export const getBrands = remembered("getBrands", () => prisma.brand.findMany({ orderBy: { name: "asc" } }));

export const getBrandsWithModels = remembered("getBrandsWithModels", async function getBrandsWithModels() {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: { machineModels: { orderBy: { name: "asc" } } },
  });
});

/** Brands and models with how many parts of the catalogue fit each one. */
export const getBrandDirectory = remembered("getBrandDirectory", async function getBrandDirectory() {
  const [brands, products] = await Promise.all([
    getBrandsWithModels(),
    prisma.product.findMany({ where: { isActive: true }, select: { compatibility: { select: { machineModelId: true } } } }),
  ]);
  return brands.map((b) => {
    const ids = new Set(b.machineModels.map((m) => m.id));
    return {
      id: b.id,
      name: b.name,
      slug: b.slug,
      origin: b.origin,
      parts: products.filter((p) => p.compatibility.some((c) => ids.has(c.machineModelId))).length,
      models: b.machineModels.map((m) => ({
        id: m.id,
        name: m.name,
        type: m.type,
        yearFrom: m.yearFrom,
        yearTo: m.yearTo,
        parts: products.filter((p) => p.compatibility.some((c) => c.machineModelId === m.id)).length,
      })),
    };
  });
});
export type BrandEntry = Awaited<ReturnType<typeof getBrandDirectory>>[number];

export const getBlogPosts = remembered("getBlogPosts", async function getBlogPosts(limit?: number) {
  return prisma.blogPost.findMany({
    // A later date keeps the story for that day.
    where: { publishedAt: { lte: new Date() } },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
});

export const getBlogPostBySlug = remembered("getBlogPostBySlug", async function getBlogPostBySlug(slug: string) {
  return prisma.blogPost.findFirst({ where: { slug, publishedAt: { lte: new Date() } } });
});

/** Albums on the gallery page, latest event first. */
export const getGalleryAlbums = remembered("getGalleryAlbums", async function getGalleryAlbums() {
  return prisma.galleryAlbum.findMany({ where: { isActive: true }, orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }] });
});

export async function getOrderByNumber(orderNumber: string) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) return null;

  return {
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discountAmount: Number(order.discountAmount),
    total: Number(order.total),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
    })),
  };
}

export async function getUserOrders(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  return orders.map((order) => ({
    ...order,
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discountAmount: Number(order.discountAmount),
    total: Number(order.total),
    items: order.items.map((item) => ({
      ...item,
      unitPrice: Number(item.unitPrice),
      lineTotal: Number(item.lineTotal),
    })),
  }));
}

export const getSiteSettings = remembered("getSiteSettings", async function getSiteSettings() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  if (settings) {
    return {
      ...settings,
      usdExchangeRate: Number(settings.usdExchangeRate),
      homeStats: readHomeStats(settings.homeStats),
      footerAbout: settings.footerAbout || DEFAULT_FOOTER_ABOUT,
      homeContent: readHomeContent(settings.homeContent),
      pagesContent: readPagesContent(settings.pagesContent),
      servicesContent: readServicesContent(settings.servicesContent),
      theme: readTheme(settings.theme),
    };
  }

  return {
    id: "singleton",
    companyName: CONTACT_INFO.companyName,
    phonePrimary: CONTACT_INFO.phonePrimary,
    phoneSecondary: CONTACT_INFO.phoneSecondary,
    whatsapp: CONTACT_INFO.whatsapp,
    email: CONTACT_INFO.email,
    address: CONTACT_INFO.address,
    hours: CONTACT_INFO.hours,
    usdExchangeRate: 64,
    quoteOnlyMode: false,
    homeStats: DEFAULT_HOME_STATS,
    footerAbout: DEFAULT_FOOTER_ABOUT,
    facebookUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
    youtubeUrl: "",
    homeContent: DEFAULT_HOME_CONTENT,
    pagesContent: DEFAULT_PAGES_CONTENT,
    servicesContent: readServicesContent({}),
    theme: readTheme({}),
    foundedYear: 0,
    updatedAt: new Date(),
  };
});

/** What the system can count for the company figures (Sobre Nós). */
export const getSystemFigures = remembered("getSystemFigures", async function getSystemFigures(): Promise<SystemFigures> {
  const { foundedYear } = await getSiteSettings();
  const [pecas, logos, users, quotes, addresses, quoteProvinces, orders, visitors] = await Promise.all([
    prisma.product.count({ where: { isActive: true } }),
    prisma.partnerLogo.findMany({ where: { isActive: true }, select: { name: true } }),
    prisma.user.findMany({ where: { company: { not: null } }, distinct: ["company"], select: { company: true } }),
    prisma.quoteRequest.findMany({ where: { company: { not: null } }, distinct: ["company"], select: { company: true } }),
    prisma.address.findMany({ distinct: ["province"], select: { province: true } }),
    prisma.quoteRequest.findMany({ where: { province: { not: null } }, distinct: ["province"], select: { province: true } }),
    prisma.order.findMany({ distinct: ["province"], select: { province: true } }),
    prisma.visitorProvince.findMany({ select: { province: true } }),
  ]);
  return {
    anos: yearsSince(foundedYear),
    pecas,
    empresas: countCompanies([...logos.map((l) => l.name), ...users.map((u) => u.company), ...quotes.map((q) => q.company)]),
    provincias: new Set([...addresses, ...quoteProvinces, ...orders, ...visitors].map((r) => r.province)).size,
  };
});

/** Card data with the store-wide quote mode applied to every product. */
async function toCards(products: Parameters<typeof toCardData>[0][]): Promise<ProductCardData[]> {
  const { quoteOnlyMode } = await getSiteSettings();
  return products.map((p) => {
    const card = toCardData(p);
    // Quote-only prices never leave the server, not even hidden in the page data.
    return quoteOnlyMode || card.quoteOnly ? { ...card, quoteOnly: true, price: 0, compareAtPrice: null } : card;
  });
}

/** True when this product must be sold by quote (no price, no checkout). */
export async function isQuoteOnly(product: { quoteOnly: boolean }) {
  return product.quoteOnly || (await getSiteSettings()).quoteOnlyMode;
}

/** Shown while no slide is active in Painel -> Hero (Início). */
const DEFAULT_HERO_SLIDES = [
  {
    id: "default-1",
    headlineMain: "A peça certa, para a máquina certa,",
    headlineHighlight: "sem paragens de obra.",
    description:
      "Catálogo completo de peças originais e alternativas para escavadoras, retroescavadoras e pás carregadoras. Compatibilidade garantida, entrega em todo Moçambique.",
    ctaLabel: "Pedir Orçamento",
    ctaHref: "/loja",
    photoUrl: "/servicos/vendapecas.png",
    photoAlt: "Conjunto de peças originais de motor: turbo, filtros, injetores e engrenagens",
    photoCompact: true,
    position: 0,
    isActive: true,
  },
  {
    id: "default-2",
    headlineMain: "A máquina que precisa,",
    headlineHighlight: "quando precisa.",
    description:
      "Empilhadores, mini-carregadoras, pás carregadoras e manipuladores telescópicos, para curta ou longa duração.",
    ctaLabel: "Pedir Orçamento",
    ctaHref: "/servicos/aluguer",
    photoUrl: "/servicos/aluguer.png",
    photoAlt: "Máquinas para aluguer: empilhador, mini-carregadora, pá carregadora e manipulador telescópico",
    photoCompact: false,
    position: 1,
    isActive: true,
  },
  {
    id: "default-3",
    headlineMain: "Transporte seguro,",
    headlineHighlight: "de obra para obra.",
    description:
      "Movimentação de empilhadores, pás carregadoras e outro equipamento pesado até à obra.",
    ctaLabel: "Pedir Orçamento",
    ctaHref: "/servicos/transporte",
    photoUrl: "/servicos/transporte.png",
    photoAlt: "Empilhador transportado num semirreboque de plataforma baixa",
    photoCompact: false,
    position: 2,
    isActive: true,
  },
  {
    id: "default-4",
    headlineMain: "Assistência técnica",
    headlineHighlight: "para máquinas pesadas.",
    description:
      "Diagnóstico, manutenção preventiva e reparação de sistemas hidráulicos, motores e transmissões.",
    ctaLabel: "Marcar Manutenção",
    ctaHref: "/servicos/manutencao",
    photoUrl: "/servicos/manutencao.png",
    photoAlt: "Técnicos a fazer manutenção ao motor de uma pá carregadora",
    photoCompact: false,
    position: 3,
    isActive: true,
  },
];

export const getHeroSlides = remembered("getHeroSlides", async function getHeroSlides() {
  const slides = await prisma.heroSlide.findMany({ where: { isActive: true }, orderBy: { position: "asc" } });
  return slides.length > 0 ? slides : DEFAULT_HERO_SLIDES;
});

export const getPromoBanners = remembered("getPromoBanners", async function getPromoBanners() {
  return prisma.promoBanner.findMany({ where: { isActive: true }, orderBy: { position: "asc" } });
});

export const getPartnerLogos = remembered("getPartnerLogos", async function getPartnerLogos() {
  const partners = await prisma.partnerLogo.findMany({ orderBy: { position: "asc" } });
  // Until the panel has its own list, the company's known clients are shown.
  if (partners.length === 0) return DEFAULT_PARTNERS.map((p) => ({ ...p, id: p.imageUrl }));
  return partners.filter((p) => p.isActive);
});

export const getPriceBounds = remembered("getPriceBounds", async function getPriceBounds() {
  const agg = await prisma.product.aggregate({
    where: { isActive: true },
    _min: { price: true },
    _max: { price: true },
  });
  return {
    min: agg._min.price ? Number(agg._min.price) : 0,
    max: agg._max.price ? Number(agg._max.price) : 0,
  };
});
