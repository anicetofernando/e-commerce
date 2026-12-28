import type { Metadata } from "next";
import Image from "next/image";
import { GuideChapterBody } from "@/components/admin/guide/chapter";
import { requireAdmin } from "@/lib/auth";
import { GUIDE } from "@/lib/admin-guide";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Guia do Painel", robots: { index: false } };

/** The guide on paper; guia/LEIA-ME.md says how its PDF is made from here. */
export default async function PrintGuidePage() {
  await requireAdmin();
  const order = GUIDE.flatMap((p) => p.chapters.map((c) => c.id));
  const number = (id: string) => order.indexOf(id) + 1;
  return (
    <article className="mx-auto max-w-[190mm] bg-white text-ink-900 print:max-w-none">
      <header className="border-b-4 border-brand-600 pb-6">
        <Image src="/images/logo/logos.png" alt="Albimaq" width={200} height={80} className="h-auto w-[200px]" priority />
        <h1 className="mt-10 text-4xl font-bold">Guia do Painel</h1>
        <p className="mt-2 text-lg text-ink-600">Como mudar o conteúdo do site, passo a passo.</p>
      </header>
      <div className="grid grid-cols-2 gap-x-10 gap-y-6 py-8">
        {GUIDE.map((p) => (
          <div key={p.part} className="break-inside-avoid">
            <h2 className="font-bold">{p.part}</h2>
            <ul className="mt-1.5">
              {p.chapters.map((c) => (
                <li key={c.id}><a href={`#${c.id}`} className="block py-0.5 text-sm text-ink-700">{number(c.id)}. {c.title}</a></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      {GUIDE.flatMap((p) => p.chapters).map((c) => (
        <section key={c.id} id={c.id} className={c.image ? "break-before-page pt-2" : "break-inside-avoid pt-10"}>
          <GuideChapterBody chapter={c} number={number(c.id)} />
        </section>
      ))}
    </article>
  );
}
