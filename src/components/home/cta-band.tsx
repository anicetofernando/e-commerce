import { MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { ButtonRow } from "@/components/ui/button-row";
import { getSiteSettings } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

const GEARS = [[260, 180, 188.8], [740, 620, 259.6], [1220, 180, 188.8]];
const teeth = (r: number) =>
  Array.from({ length: 24 }, (_, i) => [i % 2 ? r * 0.8475 : r, (i * Math.PI) / 12])
    .map(([d, angle]) => `${(d * Math.cos(angle)).toFixed(1)},${(d * Math.sin(angle)).toFixed(1)}`)
    .join(" ");

/** Drawn here, not in a file, to follow the colours chosen in the panel. */
function Gears() {
  return (
    <svg viewBox="0 0 1600 800" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" strokeWidth="18" aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full text-brand-500 opacity-25">
      {GEARS.map(([x, y, r]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <polygon points={teeth(r)} />
          <circle r={r * 0.5254} />
        </g>
      ))}
    </svg>
  );
}

export async function CtaBand() {
  const tr = await getT();
  const settings = await getSiteSettings();

  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-ink-950 to-ink-800 py-14">
      <Gears />
      <Container className="flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
        <div>
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{tr(settings.homeContent.ctaBandTitle)}</h2>
          <p className="mt-2 max-w-xl text-sm text-ink-300">{tr(settings.homeContent.ctaBandText)}</p>
        </div>
        <ButtonRow className="shrink-0 justify-center max-sm:w-full">
          <Button href="/contacto" size="lg">
            <MessageCircle size={17} className="max-[379px]:hidden" />
            {tr("Falar com a Equipa")}
          </Button>
          <Button
            href={`tel:${settings.phonePrimary}`}
            size="lg"
            variant="outline"
            className="border-white/30 bg-transparent text-white hover:border-brand-400 hover:text-brand-400"
          >
            <Phone size={17} className="max-[379px]:hidden" />
            {settings.phonePrimary}
          </Button>
        </ButtonRow>
      </Container>
    </section>
  );
}
