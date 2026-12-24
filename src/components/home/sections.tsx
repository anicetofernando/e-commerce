import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock, Quote, Truck, Wrench } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/ui/section-heading";
import { buildActivities } from "@/components/home/activities";
import { CountUp, Reveal } from "@/components/ui/reveal";
import { formatDate } from "@/lib/utils";
import type { HomeStat } from "@/lib/site-content";
import { CONTACT_CARD_KEYS, type ContactCardKey, type HomeContent } from "@/lib/home-content";

/** Photo card with the title over the picture, used for the activities and the contact options. */
function PhotoTile({
  href,
  image,
  title,
  text,
  cta,
  detail,
  external,
  tall,
  sizes,
}: {
  href: string;
  image: string;
  title: string;
  text: string;
  cta: string;
  detail?: string;
  external?: boolean;
  tall?: boolean;
  sizes: string;
}) {
  const body = (
    <>
      <Image src={image} alt="" fill sizes={sizes} className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink-950/90 via-ink-950/45 to-ink-950/5" />
      <div className="mt-auto p-5 sm:p-6">
        <h3 className="text-lg font-bold text-white">{title}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-white/80">{text}</p>
        {detail && <p className="mt-2 line-clamp-2 text-sm font-semibold text-white">{detail}</p>}
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-300 group-hover:text-brand-200">
          {cta} <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
        </span>
      </div>
      <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-brand-500 transition-transform duration-500 group-hover:scale-x-100" />
    </>
  );
  const className = `group relative isolate flex h-full ${tall ? "min-h-80 sm:min-h-96" : "min-h-64"} flex-col overflow-hidden rounded-lg bg-ink-900 transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-ink-900/10`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {body}
    </a>
  ) : (
    <Link href={href} className={className}>
      {body}
    </Link>
  );
}

export function ActivitiesSection({ content }: { content: HomeContent }) {
  const activities = buildActivities(content);
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={content.activitiesEyebrow} title={content.activitiesTitle} description={content.activitiesIntro} centered />
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map((a, i) => (
            <Reveal key={a.key} delay={i * 100} className="h-full">
              <PhotoTile
                href={a.href}
                image={a.image}
                title={a.title}
                text={a.description}
                cta={a.cta}
                tall
                sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
              />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const PROMISE_ICONS = [Clock, BadgeCheck, Truck, Wrench];

export function PromiseBand({ content }: { content: HomeContent }) {
  return (
    <section className="bg-brand-600 py-10 text-white">
      <Container>
        <h2 className="sr-only">{content.promiseTitle}</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {content.promises.map((p, i) => {
            const Icon = PROMISE_ICONS[i % PROMISE_ICONS.length];
            return (
              <Reveal key={i} delay={i * 90} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white/15">
                  <Icon size={22} />
                </span>
                <div>
                  <p className="font-bold">{p.title}</p>
                  <p className="mt-0.5 text-sm text-white/85">{p.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function AboutSection({ stats, content }: { stats: HomeStat[]; content: HomeContent }) {
  return (
    <section className="bg-ink-50/60 py-14 sm:py-16">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <Reveal variant="left" className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink-100">
          <Image src={content.aboutImage} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </Reveal>
        <Reveal variant="right" delay={100}>
          <p className="mb-1.5 text-xs font-bold tracking-widest text-brand-600 uppercase">{content.whyEyebrow}</p>
          <h2 className="text-2xl font-bold text-ink-900 sm:text-3xl">{content.whyTitle}</h2>
          <p className="mt-4 leading-relaxed text-ink-600">{content.whyText}</p>
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-ink-200 pt-6 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl font-black text-brand-600 sm:text-3xl">
                  <CountUp value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-1 text-xs text-ink-500">{s.label}</p>
              </div>
            ))}
          </div>
          <Button href="/sobre" size="lg" className="mt-8">
            {content.aboutCta} <ArrowRight size={17} />
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}

export function TestimonialsSection({ content }: { content: HomeContent }) {
  if (content.testimonials.length === 0) return null;
  return (
    <section id="testemunhos" className="scroll-mt-28 py-14 sm:py-16">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={content.testimonialsEyebrow} title={content.testimonialsTitle} centered />
        </Reveal>
        <div className="mt-8 flex flex-wrap justify-center gap-5">
          {content.testimonials.map((t, i) => (
            <Reveal key={i} delay={(i % 3) * 100} className="w-full md:w-[calc((100%-2.5rem)/3)]">
              <figure className="flex h-full flex-col rounded-lg border border-ink-100 bg-white p-6">
                <Quote size={28} className="text-brand-500" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-ink-700">“{t.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-ink-100 pt-4">
                  <p className="font-bold text-ink-900">{t.name}</p>
                  {t.role && <p className="text-xs text-ink-500">{t.role}</p>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

type Post = { id: string; slug: string; title: string; excerpt: string; coverImageUrl: string; publishedAt: Date };

export function NewsSection({ posts, content }: { posts: Post[]; content: HomeContent }) {
  if (posts.length === 0) return null;
  return (
    <section className="bg-ink-50/60 py-14 sm:py-16">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={content.newsEyebrow} title={content.newsTitle} href="/blog" hrefLabel="Ver todas" />
        </Reveal>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 100} className="h-full">
              <Link
                href={`/blog/${p.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-lg border border-ink-100 bg-white transition-all hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-ink-900/5"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-ink-100">
                  <Image src={p.coverImageUrl} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-semibold text-ink-400">{formatDate(p.publishedAt)}</p>
                  <h3 className="mt-1 leading-snug font-bold text-ink-900 group-hover:text-brand-600">{p.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-500">{p.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-semibold text-brand-600">
                    Ler mais <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ContactSection({
  content,
  phone,
  address,
  hours,
  whatsappHref,
}: {
  content: HomeContent;
  phone: string;
  address: string;
  hours: string;
  whatsappHref: string;
}) {
  const links: Record<ContactCardKey, { href: string; external?: boolean; detail?: string }> = {
    cotacao: { href: "/cotacao" },
    telefone: { href: `tel:${phone.replace(/\s/g, "")}`, detail: phone },
    whatsapp: { href: whatsappHref, external: true },
    loja: { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`, external: true, detail: address },
  };
  return (
    <section className="py-14 sm:py-16">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={content.contactEyebrow} title={content.contactTitle} description={content.contactText} centered />
        </Reveal>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CONTACT_CARD_KEYS.map((key, i) => {
            const c = content.contactCards[key];
            const l = links[key];
            return (
              <Reveal key={key} delay={i * 100} className="h-full">
                <PhotoTile
                  href={l.href}
                  external={l.external}
                  image={c.image}
                  title={c.title}
                  text={c.text}
                  detail={l.detail}
                  cta={c.cta}
                  sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                />
              </Reveal>
            );
          })}
        </div>
        {hours && <p className="mt-6 text-center text-sm text-ink-500">Horário: {hours}</p>}
      </Container>
    </section>
  );
}
