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
  points: string[];
};
export type TextItem = { title: string; text: string };

export type HomeContent = {
  heroBadges: string[];
  activitiesEyebrow: string;
  activitiesTitle: string;
  activitiesIntro: string;
  activities: Record<ActivityKey, ActivityContent>;
  ctaBandTitle: string;
  ctaBandText: string;
  whyEyebrow: string;
  whyTitle: string;
  whyText: string;
  values: TextItem[];
  stepsEyebrow: string;
  stepsTitle: string;
  stepsCta: string;
  steps: TextItem[];
  newsEyebrow: string;
  newsTitle: string;
  contactEyebrow: string;
  contactTitle: string;
  contactText: string;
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
      points: ["Motor, hidráulica, transmissão", "Identificação pelo nº de série", "Entrega em todo o país"],
    },
    aluguer: {
      title: "Aluguer de Máquinas",
      description: "Máquinas para obra, por dia, semana ou mês, com ou sem operador.",
      cta: "Pedir aluguer",
      image: "/servicos/aluguer.png",
      points: ["Escavadoras e pás carregadoras", "Com ou sem operador", "Manutenção incluída"],
    },
    transporte: {
      title: "Transporte de Máquinas",
      description: "Transporte de equipamento pesado em camião de plataforma baixa, com licenças e escolta.",
      cta: "Pedir transporte",
      image: "/servicos/transporte.png",
      points: ["Plataforma baixa", "Licenças e escolta", "Todas as províncias"],
    },
    manutencao: {
      title: "Manutenção e Reparação",
      description: "Diagnóstico, reparação e manutenção preventiva na nossa oficina ou na sua obra.",
      cta: "Pedir reparação",
      image: "/servicos/manutencao.png",
      points: ["Oficina e assistência na obra", "Hidráulica e motores", "Manutenção preventiva"],
    },
  },
  ctaBandTitle: "Não encontrou a peça que procura?",
  ctaBandText:
    "A nossa equipa técnica ajuda-o a identificar a referência correta a partir do número de série da sua máquina ou de uma peça danificada.",
  whyEyebrow: "Porquê a Albimaq",
  whyTitle: "Nascemos na oficina. Sabemos o que custa uma máquina parada.",
  whyText:
    "A Albimaq começou no aluguer e manutenção de máquinas. Hoje juntamos peças, aluguer, transporte e reparação para que a sua obra não pare.",
  values: [
    { title: "Qualidade garantida", text: "Peças originais e alternativas certificadas, testadas antes do envio." },
    { title: "Logística nacional", text: "Entregas e transporte em todas as províncias, com prazos claros." },
    { title: "Conhecimento técnico", text: "Equipa com experiência prática de oficina, não apenas de vendas." },
    { title: "Relação de longo prazo", text: "Acompanhamos a manutenção da sua frota, não só uma venda pontual." },
  ],
  stepsEyebrow: "Como funciona",
  stepsTitle: "Do pedido à obra em 4 passos.",
  stepsCta: "Começar o meu pedido",
  steps: [
    { title: "Pede a cotação", text: "Diga-nos o que precisa: peça, aluguer, transporte ou reparação. Pode juntar fotos." },
    { title: "Recebe o preço", text: "Enviamos a cotação detalhada para a sua área de cliente e para o seu email." },
    { title: "Aceita online", text: "Aceite com um clique, tire dúvidas na conversa e descarregue o PDF." },
    { title: "Entregamos", text: "Entregamos a peça, levamos a máquina ou a nossa equipa vai à obra." },
  ],
  newsEyebrow: "Notícias e dicas",
  newsTitle: "Do nosso blog",
  contactEyebrow: "Fale connosco",
  contactTitle: "Tem uma máquina parada? Respondemos hoje.",
  contactText:
    "Envie o pedido online, ligue-nos ou escreva no WhatsApp. A nossa equipa técnica ajuda a identificar a peça ou o serviço certo.",
};

/** Field limits, also used by the admin form. */
export const LIMITS = { short: 40, title: 120, text: 400, point: 60 } as const;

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

  const activities = Object.fromEntries(
    ACTIVITY_KEYS.map((k) => {
      const a = isObj(acts[k]) ? acts[k] : {};
      const d = D.activities[k];
      const points = (Array.isArray(a.points) ? a.points : [])
        .map((p) => (typeof p === "string" ? p.trim().slice(0, LIMITS.point) : ""))
        .filter(Boolean)
        .slice(0, 5);
      return [
        k,
        {
          title: str(a.title, d.title, LIMITS.title),
          description: str(a.description, d.description, LIMITS.text),
          cta: str(a.cta, d.cta, LIMITS.short),
          image: imagePath(a.image, d.image),
          points: points.length > 0 ? points : d.points,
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
    whyEyebrow: str(r.whyEyebrow, D.whyEyebrow, LIMITS.short),
    whyTitle: str(r.whyTitle, D.whyTitle, LIMITS.title),
    whyText: str(r.whyText, D.whyText, LIMITS.text),
    values: items(r.values, D.values),
    stepsEyebrow: str(r.stepsEyebrow, D.stepsEyebrow, LIMITS.short),
    stepsTitle: str(r.stepsTitle, D.stepsTitle, LIMITS.title),
    stepsCta: str(r.stepsCta, D.stepsCta, LIMITS.short),
    steps: items(r.steps, D.steps),
    newsEyebrow: str(r.newsEyebrow, D.newsEyebrow, LIMITS.short),
    newsTitle: str(r.newsTitle, D.newsTitle, LIMITS.title),
    contactEyebrow: str(r.contactEyebrow, D.contactEyebrow, LIMITS.short),
    contactTitle: str(r.contactTitle, D.contactTitle, LIMITS.title),
    contactText: str(r.contactText, D.contactText, LIMITS.text),
  };
}
