import {
  BadgeCheck, CircleDot, Clock, Cog, Droplets, Flame, Handshake, PaintRoller, ShieldCheck, Stethoscope, Truck, Users, Wrench, Zap, type LucideIcon,
} from "lucide-react";
import type { IconKey } from "@/lib/content-icons";

const ICONS: Record<IconKey, LucideIcon> = {
  qualidade: BadgeCheck,
  logistica: Truck,
  tecnica: Wrench,
  parceria: Handshake,
  relogio: Clock,
  equipa: Users,
  seguranca: ShieldCheck,
  engrenagem: Cog,
  electricidade: Zap,
  soldadura: Flame,
  pintura: PaintRoller,
  hidraulica: Droplets,
  pneus: CircleDot,
  diagnostico: Stethoscope,
};

/** Icon picked in the admin, on the soft square used by the site's cards. */
export function ContentIcon({ name }: { name: IconKey }) {
  const Icon = ICONS[name];
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
      <Icon size={24} aria-hidden />
    </span>
  );
}
