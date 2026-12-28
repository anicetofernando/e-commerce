import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileDown } from "lucide-react";
import { GuideChapterHead } from "@/components/admin/guide/chapter-head";
import { GuideIndex } from "@/components/admin/guide/guide-index";
import { GuidePicture } from "@/components/admin/guide/guide-picture";
import { GuideRemark } from "@/components/admin/guide/guide-remark";
import { GuideSteps } from "@/components/admin/guide/steps";
import { firstSteps, GUIDE, guideChapters, guideImage } from "@/lib/admin-guide";
import sizes from "@/lib/admin-guide-pictures.json";

export const metadata: Metadata = { title: "Guia do Painel — Admin" };

export default function AdminGuidePage() {
  const index = GUIDE.map((p) => ({ part: p.part, chapters: guideChapters.filter((c) => c.part === p.part).map(({ id, number, title }) => ({ id, number, title })) }));
  return (
    <div className="mx-auto max-w-[1360px]">
      <header className="mb-6 grid gap-6 rounded-xl border border-ink-100 bg-white p-5 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <h1 className="text-3xl font-bold text-ink-900 sm:text-4xl">Guia do Painel</h1>
          <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-ink-600">Como gerir o site da Albimaq, do primeiro ao último passo.</p>
          <p className="mt-4 flex max-w-[62ch] items-start gap-3 leading-relaxed text-ink-700">
            <span aria-hidden="true" className="mt-px flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white">1</span>
            <span>Os números nas imagens mostram onde carregar e por que ordem. Siga-os do 1 até ao último.</span>
          </p>
        </div>
        <a href="/api/admin/guia" className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand-600 px-5 font-semibold text-white hover:bg-brand-700">
          <FileDown size={18} /> Baixar em PDF
        </a>
      </header>

      <div className="xl:flex xl:gap-10">
        <GuideIndex parts={index} />
        <div className="min-w-0 flex-1 space-y-8 max-xl:mt-6">
          {guideChapters.map((c) => (
            <section key={c.id} id={c.id} className="scroll-mt-36 rounded-xl border border-ink-100 bg-white p-4 sm:p-8 lg:scroll-mt-20 xl:scroll-mt-6">
              <GuideChapterHead
                chapter={c}
                number={c.number}
                action={
                  <Link href={c.href} className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border border-ink-200 px-4 text-sm font-semibold text-ink-800 hover:border-brand-500 hover:text-brand-700">
                    Abrir este ecrã <ArrowRight size={16} />
                  </Link>
                }
              />
              <div className="mt-8 space-y-12">
                {c.tasks.map((t) => {
                  const first = firstSteps(t);
                  return (
                    <article key={t.id}>
                      <h3 className="mb-4 text-xl font-bold text-ink-900">{t.title}</h3>
                      <div className="space-y-8">
                        {t.screens.map((steps, i) => {
                          const name = guideImage(c.id, t.id, i);
                          const [width, height] = (sizes as Record<string, number[]>)[name];
                          return (
                            <div key={name} className="grid gap-5 2xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)] 2xl:gap-7">
                              <GuidePicture name={name} alt={`${t.title}, passos ${first[i]} a ${first[i] + steps.length - 1}`} width={width} height={height} />
                              <GuideSteps steps={steps} first={first[i]} />
                            </div>
                          );
                        })}
                        {t.done && <GuideRemark kind="done" text={t.done} />}
                      </div>
                    </article>
                  );
                })}
                {c.note && <GuideRemark kind="care" text={c.note} />}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
