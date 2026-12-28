import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getSiteSettings } from "@/lib/data";
import { SERVICE_KEYS } from "@/lib/pages-content";
import { getT } from "@/lib/i18n/server";

export async function OtherServices({ current }: { current: string }) {
  const tr = await getT();
  const { pagesContent, servicesContent } = await getSiteSettings();
  const all = [...SERVICE_KEYS.map((key) => ({ key: key as string, title: pagesContent.services.items[key].title })), { key: "pecas", title: servicesContent.partsTitle }];
  return (
    <div className="border-t border-ink-100 py-10">
      <Container>
        <h2 className="font-bold text-ink-900">{tr("Outros serviços")}</h2>
        <ul className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
          {all.filter((s) => s.key !== current).map((s) => (
            <li key={s.key}>
              <Link href={s.key === "pecas" ? "/loja" : `/servicos/${s.key}`} className="font-semibold text-brand-600 hover:underline">{tr(s.title)}</Link>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
