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
export type TextItem = { title: string; text: string };
export type Testimonial = { quote: string; name: string; role: string };
export type ContactCardKey = "cotacao" | "telefone" | "whatsapp" | "loja";
export const CONTACT_CARD_KEYS: ContactCardKey[] = ["cotacao", "telefone", "whatsapp", "loja"];
export type ContactCard = { title: string; text: string; cta: string; image: string };
export const MAX_TESTIMONIALS = 6;

export type HomeContent = {
  heroBadges: string[];
  activitiesEyebrow: string;
  activitiesTitle: string;
  activitiesIntro: string;
  activities: Record<ActivityKey, ActivityContent>;
  ctaBandTitle: string;
  ctaBandText: string;
  promiseTitle: string;
  promises: TextItem[];
  whyEyebrow: string;
  whyTitle: string;
  whyText: string;
  aboutImage: string;
  aboutCta: string;
  testimonialsEyebrow: string;
  testimonialsTitle: string;
  testimonials: Testimonial[];
  newsEyebrow: string;
  newsTitle: string;
  contactEyebrow: string;
  contactTitle: string;
  contactText: string;
  contactCards: Record<ContactCardKey, ContactCard>;
};

export const ACTIVITY_LINKS: Record<ActivityKey, string> = {
  pecas: "/loja",
  aluguer: "/servicos#aluguer",
  transporte: "/servicos#transporte",
  manutencao: "/servicos#manutencao",
};

export const DEFAULT_HOME_CONTENT: HomeContent = {
  heroBadges: ["Entrega nacional", "Peças garantidas", "Suporte técnico"],
  activitiesEyebrow: "O que fazemos",
  activitiesTitle: "Uma só empresa para tudo o que a sua máquina precisa.",
  activitiesIntro:
    "Da peça de substituição ao transporte da máquina para a obra, tratamos de tudo com a mesma equipa técnica.",
  activities: {
    pecas: {
      title: "Venda de Peças",
      description: "Peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras e camiões.",
      cta: "Ver catálogo",
      image: "/servicos/vendapecas.png",
    },
    aluguer: {
      title: "Aluguer de Máquinas",
      description: "Máquinas para obra, por dia, semana ou mês, com ou sem operador.",
      cta: "Pedir aluguer",
      image: "/servicos/aluguer.png",
    },
    transporte: {
      title: "Transporte de Máquinas",
      description: "Transporte de equipamento pesado em camião de plataforma baixa, com licenças e escolta.",
      cta: "Pedir transporte",
      image: "/servicos/transporte.png",
    },
    manutencao: {
      title: "Manutenção e Reparação",
      description: "Diagnóstico, reparação e manutenção preventiva na nossa oficina ou na sua obra.",
      cta: "Pedir reparação",
      image: "/servicos/manutencao.png",
    },
  },
  ctaBandTitle: "Não encontrou a peça que procura?",
  ctaBandText:
    "A nossa equipa técnica ajuda-o a identificar a referência correta a partir do número de série da sua máquina ou de uma peça danificada.",
  promiseTitle: "O nosso compromisso",
  promises: [
    { title: "Resposta em 24 horas", text: "Cotação enviada no próximo dia útil, para o seu email e área de cliente." },
    { title: "A peça certa", text: "Identificamos a referência pelo número de série da máquina." },
    { title: "Entrega nacional", text: "Enviamos para todas as províncias e acompanhamos o pedido." },
    { title: "Assistência na obra", text: "A nossa equipa técnica vai até à sua máquina." },
  ],
  whyEyebrow: "Quem somos",
  whyTitle: "Nascemos na oficina. Sabemos o que custa uma máquina parada.",
  whyText:
    "A Albimaq começou no aluguer e manutenção de máquinas. Hoje juntamos peças, aluguer, transporte e reparação para que a sua obra não pare.",
  aboutImage: "/images/hero-photos/aluguer.jpg",
  aboutCta: "Conhecer a empresa",
  testimonialsEyebrow: "Testemunhos",
  testimonialsTitle: "O que dizem os nossos clientes",
  testimonials: [],
  newsEyebrow: "Notícias e dicas",
  newsTitle: "Do nosso blog",
  contactEyebrow: "Fale connosco",
  contactTitle: "Tem uma máquina parada? Respondemos hoje.",
  contactText:
    "Envie o pedido online, ligue-nos ou escreva no WhatsApp. A nossa equipa técnica ajuda a identificar a peça ou o serviço certo.",
  contactCards: {
    cotacao: {
      title: "Pedir cotação",
      text: "Diga-nos o que precisa e receba o preço por email.",
      cta: "Fazer pedido",
      image: "/images/hero-photos/motor.jpg",
    },
    telefone: {
      title: "Ligar",
      text: "Fale diretamente com a nossa equipa técnica.",
      cta: "Ligar agora",
      image: "/images/hero-photos/hidraulica.jpg",
    },
    whatsapp: {
      title: "WhatsApp",
      text: "Envie uma foto da peça e receba resposta rápida.",
      cta: "Escrever",
      image: "/images/hero-photos/rodagem.jpg",
    },
    loja: {
      title: "Visitar a loja",
      text: "Venha conhecer-nos e ver as peças em stock.",
      cta: "Ver no mapa",
      image: "/images/hero-photos/transporte.jpg",
    },
  },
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

function items(v: unknown, fallback: TextItem[]): TextItem[] {
  const arr = Array.isArray(v) ? v : [];
  return fallback.map((d, i) => {
    const it = isObj(arr[i]) ? arr[i] : {};
    return { title: str(it.title, d.title, LIMITS.title), text: str(it.text, d.text, LIMITS.text) };
  });
}

/** Saved content merged over the defaults, every field checked and trimmed. */
export function readHomeContent(raw: unknown): HomeContent {
  const r = isObj(raw) ? raw : {};
  const D = DEFAULT_HOME_CONTENT;
  const acts = isObj(r.activities) ? r.activities : {};
  const badges = Array.isArray(r.heroBadges) ? r.heroBadges : [];
  const cards = isObj(r.contactCards) ? r.contactCards : {};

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
    activitiesEyebrow: str(r.activitiesEyebrow, D.activitiesEyebrow, LIMITS.short),
    activitiesTitle: str(r.activitiesTitle, D.activitiesTitle, LIMITS.title),
    activitiesIntro: str(r.activitiesIntro, D.activitiesIntro, LIMITS.text),
    activities,
    ctaBandTitle: str(r.ctaBandTitle, D.ctaBandTitle, LIMITS.title),
    ctaBandText: str(r.ctaBandText, D.ctaBandText, LIMITS.text),
    promiseTitle: str(r.promiseTitle, D.promiseTitle, LIMITS.title),
    promises: items(r.promises, D.promises),
    whyEyebrow: str(r.whyEyebrow, D.whyEyebrow, LIMITS.short),
    whyTitle: str(r.whyTitle, D.whyTitle, LIMITS.title),
    whyText: str(r.whyText, D.whyText, LIMITS.text),
    aboutImage: imagePath(r.aboutImage, D.aboutImage),
    aboutCta: str(r.aboutCta, D.aboutCta, LIMITS.short),
    testimonialsEyebrow: str(r.testimonialsEyebrow, D.testimonialsEyebrow, LIMITS.short),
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
    newsEyebrow: str(r.newsEyebrow, D.newsEyebrow, LIMITS.short),
    newsTitle: str(r.newsTitle, D.newsTitle, LIMITS.title),
    contactEyebrow: str(r.contactEyebrow, D.contactEyebrow, LIMITS.short),
    contactTitle: str(r.contactTitle, D.contactTitle, LIMITS.title),
    contactText: str(r.contactText, D.contactText, LIMITS.text),
    contactCards: Object.fromEntries(
      CONTACT_CARD_KEYS.map((k) => {
        const c = isObj(cards[k]) ? cards[k] : {};
        const d = D.contactCards[k];
        return [
          k,
          {
            title: str(c.title, d.title, LIMITS.short),
            text: str(c.text, d.text, LIMITS.title),
            cta: str(c.cta, d.cta, LIMITS.short),
            image: imagePath(c.image, d.image),
          },
        ];
      }),
    ) as Record<ContactCardKey, ContactCard>,
  };
}
