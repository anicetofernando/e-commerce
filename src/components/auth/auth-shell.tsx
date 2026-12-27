import Image from "next/image";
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

  return (
    <div className="grid lg:min-h-[calc(100vh-9.5rem)] lg:grid-cols-2">
      <div className="relative isolate flex min-h-48 items-end overflow-hidden bg-ink-950 sm:min-h-64">
        <Image
          src="/images/empresa/aluguer-manitou.jpg"
          alt={tr("Manipulador telescópico da Albimaq a trabalhar num armazém")}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="-z-10 object-cover object-[72%_45%]"
        />
        <div className="w-full bg-linear-to-t from-ink-950/95 via-ink-950/70 to-transparent px-6 pt-16 pb-6 text-white sm:px-10 lg:pt-40 lg:pb-12">
          <p className="max-w-lg text-xl leading-snug font-bold sm:text-2xl lg:text-4xl lg:leading-tight">
            {tr("A máquina certa para a sua obra não parar.")}
          </p>
          <p className="mt-2 text-sm text-white/85 lg:mt-4 lg:text-base">{tr("Venda, aluguer, manutenção e reparação.")}</p>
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
