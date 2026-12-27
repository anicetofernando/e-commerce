/**
 * Texts of the home page blocks (and the activity cards in the menu),
 * edited in admin/pagina-inicial and stored as JSON on SiteSettings.
 * Anything not saved, or saved empty, falls back to the defaults below,
 * so the page always has text.
 */

export type ActivityKey = "pecas" | "aluguer" | "transporte" | "manutencao";
export const ACTIVITY_KEYS: ActivityKey[] = ["pecas", "aluguer", "transporte", "manutencao"];

export type ActivityContent = {
  title: string;
  description: string;
  cta: string;
  image: string;
};
export type Testimonial = { quote: string; name: string; role: string };
export const MAX_TESTIMONIALS = 6;

/** Home page blocks under the hero, in their original order; the admin can move them. */
export const HOME_SECTIONS = {
  marcas: "Marcas",
  categorias: "Peças por Categoria",
  aluguer: "Aluguer de Máquinas",
  pecas: "Peças (novas, recondicionadas, usadas)",
  manutencao: "Manutenção e Reparação",
  contactos: "Contacto (morada, telefone e formulário)",
  promocoes: "Promoções",
  clientes: "Clientes",
  testemunhos: "Testemunhos",
  contacto: "Faixa “Não encontrou a peça?”",
} as const;
export type HomeSectionKey = keyof typeof HOME_SECTIONS;
export const DEFAULT_SECTION_ORDER = Object.keys(HOME_SECTIONS) as HomeSectionKey[];

/** Saved order without unknown or repeated blocks; a block missing from it goes after its original neighbour. */
export function readSectionOrder(raw: unknown): HomeSectionKey[] {
  const saved = (Array.isArray(raw) ? raw : []).filter((k): k is HomeSectionKey => DEFAULT_SECTION_ORDER.includes(k));
  const order = [...new Set(saved)];
  DEFAULT_SECTION_ORDER.forEach((key, i) => {
    if (order.includes(key)) return;
    order.splice(i === 0 ? 0 : order.indexOf(DEFAULT_SECTION_ORDER[i - 1]) + 1, 0, key);
  });
  return order;
}

export type HomeContent = {
  sectionOrder: HomeSectionKey[];
  heroBadges: string[];
  activities: Record<ActivityKey, ActivityContent>;
  ctaBandTitle: string;
  ctaBandText: string;
  testimonialsTitle: string;
  testimonials: Testimonial[];
};

export const ACTIVITY_LINKS: Record<ActivityKey, string> = {
  pecas: "/servicos/pecas",
  aluguer: "/servicos/aluguer",
  transporte: "/servicos/transporte",
  manutencao: "/servicos/manutencao",
};

export const DEFAULT_HOME_CONTENT: HomeContent = {
  sectionOrder: DEFAULT_SECTION_ORDER,
  heroBadges: ["Entrega nacional", "Peças garantidas", "Suporte técnico"],
  activities: {
    pecas: {
      title: "Venda de Peças",
      description: "Peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras e tratores.",
      cta: "Ver catálogo",
      image: "/servicos/vendapecas.png",
    },
    aluguer: {
      title: "Aluguer de Máquinas",
      description: "Empilhadores, mini-carregadoras, pás carregadoras e manipuladores telescópicos, para curta ou longa duração.",
      cta: "Pedir aluguer",
      image: "/servicos/aluguer.png",
    },
    transporte: {
      title: "Transporte de Máquinas",
      description: "Movimentação de empilhadores, pás carregadoras e outro equipamento pesado até à obra.",
      cta: "Pedir transporte",
      image: "/servicos/transporte.png",
    },
    manutencao: {
      title: "Manutenção e Reparação",
      description: "Diagnóstico, manutenção preventiva e reparação de sistemas hidráulicos, motores e transmissões.",
      cta: "Pedir reparação",
      image: "/servicos/manutencao.png",
    },
  },
  ctaBandTitle: "Não encontrou a peça que procura?",
  ctaBandText:
    "A nossa equipa técnica ajuda-o a identificar a referência correta a partir do número de série da sua máquina ou de uma peça danificada.",
  testimonialsTitle: "O que dizem os clientes",
  testimonials: [],
};

/** Field limits, also used by the admin form. */
export const LIMITS = { short: 40, title: 120, text: 400, quote: 600 } as const;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function str(v: unknown, fallback: string, max: number) {
  const s = typeof v === "string" ? v.trim().slice(0, max) : "";
  return s || fallback;
}

/** Image path: a site path or a Cloudinary URL only. */
function imagePath(v: unknown, fallback: string) {
  if (typeof v !== "string") return fallback;
  const s = v.trim();
  return /^\/[\w\-./]+$/.test(s) || /^https:\/\/res\.cloudinary\.com\/[^\s"']+$/.test(s) ? s : fallback;
}

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Saved content merged over the defaults, every field checked and trimmed. */
export function readHomeContent(raw: unknown): HomeContent {
  const r = isObj(raw) ? raw : {};
  const D = DEFAULT_HOME_CONTENT;
  const acts = isObj(r.activities) ? r.activities : {};
  const badges = Array.isArray(r.heroBadges) ? r.heroBadges : [];

  const activities = Object.fromEntries(
    ACTIVITY_KEYS.map((k) => {
      const a = isObj(acts[k]) ? acts[k] : {};
      const d = D.activities[k];
      return [
        k,
        {
          title: str(a.title, d.title, LIMITS.title),
          description: str(a.description, d.description, LIMITS.text),
          cta: str(a.cta, d.cta, LIMITS.short),
          image: imagePath(a.image, d.image),
        },
      ];
    }),
  ) as Record<ActivityKey, ActivityContent>;

  return {
    sectionOrder: readSectionOrder(r.sectionOrder),
    heroBadges: D.heroBadges.map((d, i) => str(badges[i], d, LIMITS.short)),
    activities,
    ctaBandTitle: str(r.ctaBandTitle, D.ctaBandTitle, LIMITS.title),
    ctaBandText: str(r.ctaBandText, D.ctaBandText, LIMITS.text),
    testimonialsTitle: str(r.testimonialsTitle, D.testimonialsTitle, LIMITS.title),
    testimonials: (Array.isArray(r.testimonials) ? r.testimonials : [])
      .filter(isObj)
      .map((t) => ({
        quote: clean(t.quote, LIMITS.quote),
        name: clean(t.name, LIMITS.title),
        role: clean(t.role, LIMITS.title),
      }))
      .filter((t) => t.quote && t.name)
      .slice(0, MAX_TESTIMONIALS),
  };
}
