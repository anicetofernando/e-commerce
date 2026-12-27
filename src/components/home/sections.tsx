import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { buildActivities } from "@/components/home/activities";
import { formatDate } from "@/lib/utils";
import type { HomeContent } from "@/lib/home-content";

/** The company's four lines of business: photo, name, one sentence and a link. */
export function ActivitiesSection({ content }: { content: HomeContent }) {
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <SectionHeading title={content.activitiesTitle} />
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {buildActivities(content).map((a) => (
            <Link key={a.key} href={a.href} className="group flex flex-col">
              <div className="relative aspect-[3/2] overflow-hidden rounded-md bg-ink-900">
                <Image src={a.image} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
              </div>
              <h3 className="mt-4 font-bold text-ink-900 group-hover:text-brand-600">{a.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">{a.description}</p>
              <span className="mt-auto pt-3 text-sm font-semibold text-brand-600 group-hover:underline">{a.cta}</span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function AboutSection({ content }: { content: HomeContent }) {
  return (
    <section className="border-t border-ink-100 py-14 sm:py-16">
      <Container className="grid gap-4 lg:grid-cols-[1fr_2fr] lg:gap-10">
        <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">{content.whyTitle}</h2>
        <div>
          <p className="max-w-2xl leading-relaxed text-ink-600">{content.whyText}</p>
          <Link href="/sobre" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
            {content.aboutCta} <ArrowRight size={16} />
          </Link>
        </div>
      </Container>
    </section>
  );
}

/** Real quotes added in the admin; nothing is shown until there is at least one. */
export function TestimonialsSection({ content }: { content: HomeContent }) {
  if (content.testimonials.length === 0) return null;
  return (
    <section className="border-t border-ink-100 py-14 sm:py-16">
      <Container>
        <SectionHeading title={content.testimonialsTitle} />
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

type Post = { id: string; slug: string; title: string; excerpt: string; publishedAt: Date };

export function NewsSection({ posts, content }: { posts: Post[]; content: HomeContent }) {
  if (posts.length === 0) return null;
  return (
    <section className="bg-ink-50/60 py-14 sm:py-16">
      <Container>
        <SectionHeading title={content.newsTitle} href="/blog" hrefLabel="Ver todas" />
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {posts.map((p) => (
            <article key={p.id} className="border-t border-ink-200 pt-4">
              <p className="text-xs text-ink-500">{formatDate(p.publishedAt)}</p>
              <h3 className="mt-1 leading-snug font-bold text-ink-900">
                <Link href={`/blog/${p.slug}`} className="hover:text-brand-600">{p.title}</Link>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">{p.excerpt}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
