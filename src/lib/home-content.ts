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

export type HomeContent = {
  heroBadges: string[];
  activitiesTitle: string;
  activities: Record<ActivityKey, ActivityContent>;
  ctaBandTitle: string;
  ctaBandText: string;
  whyTitle: string;
  whyText: string;
  aboutCta: string;
  testimonialsTitle: string;
  testimonials: Testimonial[];
  newsTitle: string;
};

export const ACTIVITY_LINKS: Record<ActivityKey, string> = {
  pecas: "/loja",
  aluguer: "/servicos#aluguer",
  transporte: "/servicos#transporte",
  manutencao: "/servicos#manutencao",
};

export const DEFAULT_HOME_CONTENT: HomeContent = {
  heroBadges: ["Entrega nacional", "Peças garantidas", "Suporte técnico"],
  activitiesTitle: "O que fazemos",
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
  whyTitle: "Sobre a Albimaq",
  whyText:
    "A Albimaq começou no aluguer e manutenção de máquinas de construção e transporte. Hoje também fornece peças originais e alternativas para equipamento pesado, a partir da Beira.",
  aboutCta: "Conhecer a empresa",
  testimonialsTitle: "O que dizem os clientes",
  testimonials: [],
  newsTitle: "Notícias",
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
    heroBadges: D.heroBadges.map((d, i) => str(badges[i], d, LIMITS.short)),
    activitiesTitle: str(r.activitiesTitle, D.activitiesTitle, LIMITS.title),
    activities,
    ctaBandTitle: str(r.ctaBandTitle, D.ctaBandTitle, LIMITS.title),
    ctaBandText: str(r.ctaBandText, D.ctaBandText, LIMITS.text),
    whyTitle: str(r.whyTitle, D.whyTitle, LIMITS.title),
    whyText: str(r.whyText, D.whyText, LIMITS.text),
    aboutCta: str(r.aboutCta, D.aboutCta, LIMITS.short),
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
    newsTitle: str(r.newsTitle, D.newsTitle, LIMITS.title),
  };
}
