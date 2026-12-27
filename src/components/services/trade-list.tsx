import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ContentIcon } from "@/components/ui/content-icon";
import { itemSlug, type Trade } from "@/lib/services-content";
import { getT } from "@/lib/i18n/server";

/** Workshop trades (mechanic, metalworker, painter…); a card opens the repair form with that trade chosen. */
export async function TradeList({ trades }: { trades: Trade[] }) {
  const tr = await getT();
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {trades.map((t) => (
        <li key={t.name} className="group relative flex flex-col rounded-lg border border-ink-100 bg-white p-5 transition-shadow hover:shadow-lg hover:shadow-ink-900/10 sm:p-6">
          <ContentIcon name={t.icon} />
          <h3 className="mt-4 text-lg font-bold text-ink-900">
            <Link href={`/cotacao?tipo=reparacao&item=${itemSlug(t)}`} className="after:absolute after:inset-0">{tr(t.name)}</Link>
          </h3>
          <p className="mt-2 leading-relaxed text-ink-600">{tr(t.description)}</p>
          {t.specs.length > 0 && <p className="mt-3 text-sm leading-relaxed text-ink-700">{t.specs.map((s) => tr(s)).join(" · ")}</p>}
          <p className="mt-auto flex items-center gap-1.5 pt-5 font-semibold text-brand-600 group-hover:underline">
            {tr("Pedir este serviço")} <ArrowRight size={16} aria-hidden />
          </p>
        </li>
      ))}
    </ul>
  );
}
