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
    <div className="grid lg:min-h-[calc(100vh-9.5rem)] lg:grid-cols-[1.15fr_1fr]">
      {/* The words are always beside the person, at the height of the face; he stands on the panel's base, against its right side. */}
      <div className="flex items-end overflow-hidden bg-ink-900 text-white">
        <div className="flex w-full items-center justify-end">
          <div className="min-w-0 flex-1 py-6 pl-6 sm:max-w-xs sm:pl-0 lg:max-w-md lg:py-10 lg:pl-8 xl:pl-12">
            <p className="text-xl leading-tight font-bold sm:text-3xl xl:text-4xl">{tr("Boas-vindas à Albimaq")}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-300 lg:mt-3 lg:text-base">{tr("Estamos aqui para ajudar a sua obra a não parar.")}</p>
            <ul className="mt-6 hidden space-y-3 text-sm text-ink-200 lg:block">
              {points.map(({ Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                  <Icon size={18} aria-hidden className="mt-0.5 shrink-0 text-brand-500" /> {text}
                </li>
              ))}
            </ul>
          </div>
          {/* The picture is empty on its right side: the frame leaves that part out. */}
          <div className="relative mt-4 aspect-[0.95] w-[50%] shrink-0 self-end sm:w-80 lg:mt-10 lg:w-[58%] lg:max-w-[34rem]">
            <Image
              src="/images/empresa/boas-vindas.webp"
              alt=""
              fill
              priority
              sizes="(min-width:1024px) 720px, 400px"
              className="object-cover object-left-bottom"
            />
          </div>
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
