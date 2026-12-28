import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileDown } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { GuideChapterBody } from "@/components/admin/guide/chapter";
import { GUIDE } from "@/lib/admin-guide";

export const metadata: Metadata = { title: "Guia do Painel — Admin" };

export default function AdminGuidePage() {
  const order = GUIDE.flatMap((p) => p.chapters.map((c) => c.id));
  const number = (id: string) => order.indexOf(id) + 1;
  return (
    <div className="max-w-5xl">
      <AdminPageHeader
        title="Guia do Painel"
        description="Como mudar o conteúdo do site, passo a passo."
        action={
          <a href="/api/admin/guia" className="inline-flex h-11 items-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
            <FileDown size={17} /> Baixar em PDF
          </a>
        }
      />

      <nav aria-label="Índice do guia" className="mb-8 grid gap-6 rounded-xl border border-ink-100 bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        {GUIDE.map((p) => (
          <div key={p.part}>
            <h2 className="font-bold text-ink-900">{p.part}</h2>
            <ul className="mt-2">
              {p.chapters.map((c) => (
                <li key={c.id}>
                  <a href={`#${c.id}`} className="block py-1.5 text-sm text-ink-600 hover:text-brand-600">{number(c.id)}. {c.title}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-5">
        {GUIDE.flatMap((p) => p.chapters).map((c) => (
          <section key={c.id} id={c.id} className="scroll-mt-4 rounded-xl border border-ink-100 bg-white p-5 sm:p-6">
            <GuideChapterBody chapter={c} number={number(c.id)} />
            <Link href={c.href} className="mt-5 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
              Abrir este ecrã <ArrowRight size={16} />
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
