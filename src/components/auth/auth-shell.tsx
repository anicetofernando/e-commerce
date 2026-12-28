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
      <div className="relative isolate flex items-center overflow-hidden bg-ink-900 px-6 py-8 text-white sm:px-10 lg:p-12">
        <div className="max-w-md">
          <p className="text-2xl leading-tight font-bold lg:text-4xl">{tr("Boas-vindas à Albimaq")}</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-300 lg:mt-4 lg:text-base">{tr("Estamos aqui para ajudar a sua obra a não parar.")}</p>
          <ul className="mt-8 hidden space-y-4 text-sm text-ink-200 lg:block">
            {points.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon size={18} aria-hidden className="shrink-0 text-brand-500" /> {text}
              </li>
            ))}
          </ul>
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
