import { isIconKey, type IconKey } from "./content-icons";
import { slugify } from "./utils";

/**
 * What the company has to offer in each service page: machines for rent,
 * transport equipment, workshop trades and photos of parts. Edited in
 * admin/servicos and stored as JSON on SiteSettings. A list is kept as
 * saved, so items can be removed; never saved, it uses the defaults below.
 */
export type RentalMachine = { name: string; kind: string; capacity: string; description: string; specs: string[]; image: string };
export type TransportUnit = { name: string; capacity: string; description: string; specs: string[]; image: string };
export type Trade = { name: string; description: string; specs: string[]; icon: IconKey };
export type PartPhoto = { name: string; image: string };

export type ServicesContent = {
  machinesTitle: string;
  machinesIntro: string;
  machines: RentalMachine[];
  transportTitle: string;
  transportIntro: string;
  transport: TransportUnit[];
  tradesTitle: string;
  tradesIntro: string;
  trades: Trade[];
  partsTitle: string;
  partsDescription: string;
  partsBanner: string;
  photosTitle: string;
  photosIntro: string;
  photos: PartPhoto[];
};

export const SERVICE_LIMITS = { short: 80, text: 400, line: 120, lines: 8, items: 60 } as const;

// The equipment, loads and trades come from the company's own price table
// (src/lib/pricing-data.ts); the figures of each model from its maker.
export const DEFAULT_SERVICES_CONTENT: ServicesContent = {
  machinesTitle: "Máquinas para alugar",
  machinesIntro: "Escolha a máquina e preencha o pedido. Respondemos com o preço e a disponibilidade.",
  machines: [
    {
      name: "Empilhador 2,5 toneladas",
      kind: "Empilhadores",
      capacity: "2,5 toneladas",
      description: "Para carga e descarga em armazéns e espaços mais apertados.",
      specs: ["Carga e descarga de camiões", "Armazéns e pátios", "Com ou sem combustível incluído"],
      image: "/images/empresa/aluguer-empilhador.jpg",
    },
    {
      name: "Empilhador 3 toneladas",
      kind: "Empilhadores",
      capacity: "3 toneladas",
      description: "Para fertilizante ensacado e carga paletizada. Temos várias unidades.",
      specs: ["Sacos grandes e paletes", "Armazéns e pátios", "Com ou sem combustível incluído"],
      image: "/images/empresa/aluguer-empilhador.jpg",
    },
    {
      name: "Empilhador 4 toneladas",
      kind: "Empilhadores",
      capacity: "4 toneladas",
      description: "Para cargas mais densas, como o cobre.",
      specs: ["Cargas pesadas e compactas", "Armazéns e pátios", "Com ou sem combustível incluído"],
      image: "/images/empresa/aluguer-empilhador.jpg",
    },
    {
      name: "Empilhador 4,5 toneladas",
      kind: "Empilhadores",
      capacity: "4,5 toneladas",
      description: "O nosso empilhador de maior capacidade.",
      specs: ["Cargas pesadas e compactas", "Armazéns e pátios", "Com ou sem combustível incluído"],
      image: "/images/empresa/aluguer-empilhador.jpg",
    },
    {
      name: "Manitou MT1435",
      kind: "Manipuladores telescópicos",
      capacity: "3,5 toneladas",
      description: "Manipulador telescópico para carregar, elevar e trabalhar em altura.",
      specs: ["Elevação até cerca de 13,5 m", "Balde para enxofre, cromo e fertilizante", "Cesto para pessoas", "Garras para tambores"],
      image: "/images/empresa/aluguer-manitou.jpg",
    },
    {
      name: "Pá carregadora CAT 950G",
      kind: "Pás carregadoras",
      capacity: "Balde de 2,7 a 4 m³",
      description: "Para carregar e movimentar grandes volumes de material a granel.",
      specs: ["Peso de cerca de 18 toneladas", "Enxofre e fertilizante a granel", "Com ou sem combustível incluído"],
      image: "/servicos/aluguer.png",
    },
    {
      name: "Mini-carregadora Bobcat S175 / S185",
      kind: "Mini-carregadoras",
      capacity: "Cerca de 800 kg",
      description: "Compacta, para trabalhar onde as máquinas grandes não entram.",
      specs: ["Ferro-cromo e outros agregados", "Vassoura mecânica para limpeza", "Espaços apertados"],
      image: "/images/maquinas/mini-carregadora.webp",
    },
    {
      name: "Rampa de contentor",
      kind: "Outro equipamento",
      capacity: "",
      description: "Para o empilhador entrar e sair do contentor com a carga.",
      specs: ["Carga e descarga de contentores"],
      image: "",
    },
    {
      name: "Compressor de ar",
      kind: "Outro equipamento",
      capacity: "8 bar",
      description: "Ar comprimido para ferramentas e martelos na obra.",
      specs: ["Com ou sem combustível incluído"],
      image: "",
    },
    {
      name: "Martelo demolidor",
      kind: "Outro equipamento",
      capacity: "",
      description: "Para partir betão e pavimento.",
      specs: ["Demolição e abertura de valas"],
      image: "",
    },
  ],
  transportTitle: "Equipamento de transporte",
  transportIntro: "Usamos o veículo certo para o peso da sua máquina.",
  transport: [
    {
      name: "Atrelado ligeiro",
      capacity: "Até 5 toneladas",
      description: "Para empilhadores e equipamento mais leve.",
      specs: ["Empilhadores pequenos", "Mini-carregadoras", "Compressores e acessórios"],
      image: "",
    },
    {
      name: "Camião com rebaixada",
      capacity: "Até 30 toneladas",
      description: "Plataforma baixa para máquinas pesadas, com a carga amarrada em segurança.",
      specs: ["Pás carregadoras", "Manipuladores telescópicos", "Outro equipamento pesado"],
      image: "/servicos/transporte.png",
    },
  ],
  tradesTitle: "Serviços da oficina",
  tradesIntro: "Escolha o serviço de que precisa e descreva a avaria ou o trabalho.",
  trades: [
    {
      name: "Mecânico",
      icon: "tecnica",
      description: "Diagnóstico, manutenção preventiva e reparação de motores e transmissões.",
      specs: ["Motores", "Transmissões", "Travões", "Revisões periódicas"],
    },
    {
      name: "Electricista auto",
      icon: "electricidade",
      description: "Procura e reparação de avarias no sistema eléctrico da máquina.",
      specs: ["Baterias e alternadores", "Motores de arranque", "Luzes e cablagem"],
    },
    {
      name: "Serralheiro",
      icon: "soldadura",
      description: "Trabalho em metal para recuperar e reforçar partes da máquina.",
      specs: ["Soldadura", "Estruturas e suportes", "Baldes e garfos"],
    },
    {
      name: "Pintor e chapeiro",
      icon: "pintura",
      description: "Recuperação da chapa e pintura da máquina.",
      specs: ["Reparação de chapa", "Preparação e pintura"],
    },
    {
      name: "Sistemas hidráulicos",
      icon: "hidraulica",
      description: "Reparação de fugas e perda de força no sistema hidráulico.",
      specs: ["Bombas e válvulas", "Cilindros", "Mangueiras e vedantes"],
    },
    {
      name: "Pneus",
      icon: "pneus",
      description: "Serviço de pneus para empilhadores e máquinas.",
      specs: ["Empilhadores de 2 a 5 toneladas", "Pneus dianteiros e traseiros"],
    },
  ],
  partsTitle: "Venda de Peças",
  partsDescription: "Peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras e tratores.",
  partsBanner: "/images/hero-photos/motor.jpg",
  photosTitle: "Fotos das peças",
  photosIntro: "Carregue numa foto para ver em grande e passar por todas.",
  photos: [
    { name: "Turbocompressor", image: "/images/pecas/turbo.webp" },
    { name: "Filtros de óleo", image: "/images/pecas/filtros-oleo.webp" },
    { name: "Filtro de ar", image: "/images/pecas/filtro-ar.webp" },
    { name: "Filtro hidráulico", image: "/images/pecas/filtro-hidraulico.webp" },
    { name: "Bomba de água", image: "/images/pecas/bomba-agua.webp" },
    { name: "Engrenagens", image: "/images/pecas/engrenagens.webp" },
    { name: "Rolamentos", image: "/images/pecas/rolamentos.webp" },
    { name: "Pistão", image: "/images/pecas/pistao.webp" },
    { name: "Injectores", image: "/images/pecas/injetores.webp" },
    { name: "Correias", image: "/images/pecas/correias.webp" },
    { name: "Juntas", image: "/images/pecas/juntas.webp" },
    { name: "Vedantes", image: "/images/pecas/vedantes.webp" },
  ],
};

/** Address-friendly name of an item, used to open the quote form with it chosen. */
export const itemSlug = (item: { name: string }) => slugify(item.name);

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const lines = (v: unknown) =>
  (Array.isArray(v) ? v : typeof v === "string" ? v.split("\n") : [])
    .map((x) => clean(x, SERVICE_LIMITS.line))
    .filter(Boolean)
    .slice(0, SERVICE_LIMITS.lines);
const picture = (v: unknown) => {
  const s = clean(v, 500);
  return /^\/[\w\-./]+$/.test(s) || /^https:\/\/res\.cloudinary\.com\/[^\s"']+$/.test(s) ? s : "";
};

/** Saved content merged over the defaults, every field checked and trimmed. */
export function readServicesContent(raw: unknown): ServicesContent {
  const r = isObj(raw) ? raw : {};
  const D = DEFAULT_SERVICES_CONTENT;
  const L = SERVICE_LIMITS;
  const title = (k: "machinesTitle" | "transportTitle" | "tradesTitle" | "partsTitle" | "photosTitle") => clean(r[k], L.short) || D[k];
  const text = (k: "machinesIntro" | "transportIntro" | "tradesIntro" | "partsDescription" | "photosIntro") => clean(r[k], L.text) || D[k];
  const list = <T extends { name: string }>(k: string, defaults: T[], read: (o: Obj) => T) => {
    const saved = r[k];
    return Array.isArray(saved) ? saved.filter(isObj).map(read).filter((i) => i.name).slice(0, L.items) : defaults;
  };
  const base = (o: Obj) => ({ name: clean(o.name, L.short), description: clean(o.description, L.text), specs: lines(o.specs) });

  return {
    machinesTitle: title("machinesTitle"),
    machinesIntro: text("machinesIntro"),
    machines: list("machines", D.machines, (o) => ({ ...base(o), kind: clean(o.kind, L.short) || "Outro equipamento", capacity: clean(o.capacity, L.short), image: picture(o.image) })),
    transportTitle: title("transportTitle"),
    transportIntro: text("transportIntro"),
    transport: list("transport", D.transport, (o) => ({ ...base(o), capacity: clean(o.capacity, L.short), image: picture(o.image) })),
    tradesTitle: title("tradesTitle"),
    tradesIntro: text("tradesIntro"),
    trades: list("trades", D.trades, (o) => ({ ...base(o), icon: isIconKey(o.icon) ? o.icon : "tecnica" })),
    partsTitle: title("partsTitle"),
    partsDescription: text("partsDescription"),
    partsBanner: picture(r.partsBanner) || D.partsBanner,
    photosTitle: title("photosTitle"),
    photosIntro: text("photosIntro"),
    photos: list("photos", D.photos, (o) => ({ name: clean(o.name, L.short), image: picture(o.image) })).filter((p) => p.image),
  };
}
