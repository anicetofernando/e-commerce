import Image from "next/image";
import { FileText, MessagesSquare, Wrench } from "lucide-react";
import { getT } from "@/lib/i18n/server";

export async function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const tr = await getT();
  const points = [
    { Icon: FileText, text: tr("Peça cotações e acompanhe as respostas") },
    { Icon: MessagesSquare, text: tr("Fale directamente com a nossa equipa") },
    { Icon: Wrench, text: tr("Peças, aluguer, transporte e manutenção") },
  ];

  return (
    <div className="grid lg:min-h-[calc(100vh-9.5rem)] lg:grid-cols-2">
      {/* Phones: text beside the person. Wide screens: text above, person standing on the panel's base. */}
      <div className="flex justify-between overflow-hidden bg-ink-900 text-white lg:flex-col">
        <div className="min-w-0 flex-1 self-center py-6 pl-6 sm:pl-10 lg:flex-none lg:self-start lg:px-12 lg:pt-12 lg:pb-8">
          <p className="text-xl leading-tight font-bold sm:text-3xl lg:text-4xl">{tr("Boas-vindas à Albimaq")}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-300 lg:mt-3 lg:text-base">{tr("Estamos aqui para ajudar a sua obra a não parar.")}</p>
          <ul className="mt-6 hidden space-y-3 text-sm text-ink-200 lg:block">
            {points.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon size={18} aria-hidden className="shrink-0 text-brand-500" /> {text}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative w-[46%] max-w-64 shrink-0 self-end pt-4 lg:w-full lg:max-w-none lg:min-h-64 lg:flex-1 lg:pt-0">
          <Image
            src="/images/empresa/boas-vindas.webp"
            alt=""
            width={1220}
            height={927}
            priority
            sizes="(min-width:1024px) 510px, 256px"
            className="h-auto w-full lg:absolute lg:right-0 lg:bottom-0 lg:h-full lg:max-h-[30rem] lg:object-contain lg:object-right-bottom"
          />
        </div>
      </div>

      <div className="flex items-center justify-center px-6 py-10 sm:p-10">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-ink-900">{tr(title)}</h1>
          <p className="mt-1.5 mb-6 text-sm text-ink-500">{tr(subtitle)}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
