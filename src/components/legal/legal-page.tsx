import { Fragment } from "react";
import { Container } from "@/components/ui/container";
import { toParagraphs, type LegalPage } from "@/lib/pages-content";

/** One paragraph with {email} as a mail link and {empresa} as the company name. */
function Paragraph({ text, email, company }: { text: string; email: string; company: string }) {
  const parts = text.replaceAll("{empresa}", company).split("{email}");
  return (
    <p>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {part}
          {i < parts.length - 1 && (
            <a href={`mailto:${email}`} className="text-brand-600 hover:underline">
              {email}
            </a>
          )}
        </Fragment>
      ))}
    </p>
  );
}

/** Terms / privacy page, edited in admin/paginas; sections are numbered in order. */
export function LegalPageView({ page, email, company }: { page: LegalPage; email: string; company: string }) {
  return (
    <Container className="max-w-3xl py-10 sm:py-12">
      <h1 className="text-2xl font-bold text-ink-900 sm:text-3xl">{page.title}</h1>
      <p className="mt-2 text-sm text-ink-500">Última atualização: {page.updated}</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-ink-600">
        {page.sections.map((section, i) => (
          <section key={i} className="space-y-3">
            <h2 className="mb-2 text-lg font-bold text-ink-900">
              {i + 1}. {section.title}
            </h2>
            {toParagraphs(section.text).map((p, j) => (
              <Paragraph key={j} text={p} email={email} company={company} />
            ))}
          </section>
        ))}
      </div>
    </Container>
  );
}
