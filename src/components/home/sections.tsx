import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { HomeContent } from "@/lib/home-content";
import { getT } from "@/lib/i18n/server";

/** Real quotes added in the admin; nothing is shown until there is at least one. */
export async function TestimonialsSection({ content }: { content: HomeContent }) {
  const tr = await getT();
  if (content.testimonials.length === 0) return null;
  return (
    <section className="border-t border-ink-100 py-14 sm:py-16">
      <Container>
        <SectionHeading title={tr(content.testimonialsTitle)} />
        <div className="mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {content.testimonials.map((t, i) => (
            <figure key={i} className="border-l-2 border-ink-200 pl-5">
              <blockquote className="leading-relaxed text-ink-700">“{t.quote}”</blockquote>
              <figcaption className="mt-3 text-sm">
                <span className="font-bold text-ink-900">{t.name}</span>
                {t.role && <span className="block text-ink-500">{t.role}</span>}
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
