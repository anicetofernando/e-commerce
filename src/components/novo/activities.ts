import { Cog, Truck, Wrench, Tractor, type LucideIcon } from "lucide-react";

export type Activity = {
  key: string;
  title: string;
  short: string;
  description: string;
  href: string;
  cta: string;
  image: string;
  heroPhoto: string;
  icon: LucideIcon;
  points: string[];
};

/** The company's four lines of business, shown in the hero, the menu and the activities block. */
export const ACTIVITIES: Activity[] = [
  {
    key: "pecas",
    title: "Venda de Peças",
    short: "Peças",
    description: "Peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras e camiões.",
    href: "/loja",
    cta: "Ver catálogo",
    image: "/servicos/vendapecas.png",
    heroPhoto: "/images/hero-photos/motor.jpg",
    icon: Cog,
    points: ["Motor, hidráulica, transmissão", "Identificação pelo nº de série", "Entrega em todo o país"],
  },
  {
    key: "aluguer",
    title: "Aluguer de Máquinas",
    short: "Aluguer",
    description: "Máquinas para obra, por dia, semana ou mês, com ou sem operador.",
    href: "/servicos#aluguer",
    cta: "Pedir aluguer",
    image: "/servicos/aluguer.png",
    heroPhoto: "/servicos/aluguer.png",
    icon: Tractor,
    points: ["Escavadoras e pás carregadoras", "Com ou sem operador", "Manutenção incluída"],
  },
  {
    key: "transporte",
    title: "Transporte de Máquinas",
    short: "Transporte",
    description: "Transporte de equipamento pesado em camião de plataforma baixa, com licenças e escolta.",
    href: "/servicos#transporte",
    cta: "Pedir transporte",
    image: "/servicos/transporte.png",
    heroPhoto: "/images/hero-photos/transporte.jpg",
    icon: Truck,
    points: ["Plataforma baixa", "Licenças e escolta", "Todas as províncias"],
  },
  {
    key: "manutencao",
    title: "Manutenção e Reparação",
    short: "Manutenção",
    description: "Diagnóstico, reparação e manutenção preventiva na nossa oficina ou na sua obra.",
    href: "/servicos#manutencao",
    cta: "Pedir reparação",
    image: "/servicos/manutencao.png",
    heroPhoto: "/images/hero-photos/hidraulica.jpg",
    icon: Wrench,
    points: ["Oficina e assistência na obra", "Hidráulica e motores", "Manutenção preventiva"],
  },
];

/**
 * Background video for the hero. Leave empty to show the activity photos
 * with slow camera motion instead. Point it at an MP4 (ideally on
 * Cloudinary, ~15–20 s, muted, under 5 MB) to switch the hero to video.
 */
export const HERO_VIDEO_URL = process.env.NEXT_PUBLIC_HERO_VIDEO_URL ?? "";
export const HERO_VIDEO_POSTER = "/images/hero-photos/transporte.jpg";
