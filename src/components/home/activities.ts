import { Cog, Truck, Wrench, Tractor, type LucideIcon } from "lucide-react";

export type Activity = {
  key: string;
  title: string;
  short: string;
  description: string;
  href: string;
  cta: string;
  image: string;
  icon: LucideIcon;
  points: string[];
};

/** The company's four lines of business, shown in the menu and on the home page. */
export const ACTIVITIES: Activity[] = [
  {
    key: "pecas",
    title: "Venda de Peças",
    short: "Peças",
    description: "Peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras e camiões.",
    href: "/loja",
    cta: "Ver catálogo",
    image: "/servicos/vendapecas.png",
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
    icon: Wrench,
    points: ["Oficina e assistência na obra", "Hidráulica e motores", "Manutenção preventiva"],
  },
];
