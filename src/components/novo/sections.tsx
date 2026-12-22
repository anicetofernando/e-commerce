import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ClipboardList,
  FileText,
  Handshake,
  Truck,
  ShieldCheck,
  Wrench,
  Users,
  MapPin,
  Phone,
  Clock,
  MessageCircle,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { ACTIVITIES } from "@/components/novo/activities";
import { CountUp, Reveal } from "@/components/novo/reveal";
import { formatDate } from "@/lib/utils";

function Eyebrow({ children, light }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-xs font-bold tracking-[0.22em] uppercase ${light ? "text-brand-400" : "text-brand-600"}`}>
      <span className={`h-px w-8 ${light ? "bg-brand-400" : "bg-brand-600"}`} />
      {children}
    </p>
  );
}

export function ActivitiesSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <Reveal className="max-w-2xl">
            <Eyebrow>O que fazemos</Eyebrow>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl lg:text-5xl">
              Uma só empresa para tudo o que a sua máquina precisa.
            </h2>
          </Reveal>
          <Reveal delay={120} className="max-w-md text-ink-500">
            Da peça de substituição ao transporte da máquina para a obra, tratamos de tudo com a mesma equipa técnica.
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ACTIVITIES.map((a, i) => (
            <Reveal key={a.key} delay={i * 110} className="h-full">
              <Link
                href={a.href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-100 bg-white transition-all duration-500 hover:-translate-y-2 hover:border-brand-200 hover:shadow-2xl hover:shadow-ink-900/10"
              >
                <div className="relative h-48 overflow-hidden bg-ink-900">
                  <Image
                    src={a.image}
                    alt={a.title}
                    fill
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 to-transparent" />
                  <span className="absolute top-4 left-4 text-5xl font-black text-white/15">0{i + 1}</span>
                  <span className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <a.icon size={21} />
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <h3 className="text-lg font-bold text-ink-900 group-hover:text-brand-600">{a.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-500">{a.description}</p>
                  <ul className="mt-4 space-y-1.5">
                    {a.points.map((p) => (
                      <li key={p} className="flex items-center gap-2 text-sm text-ink-700">
                        <Check size={14} className="shrink-0 text-brand-600" /> {p}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-auto flex items-center gap-2 pt-6 text-sm font-bold text-brand-600">
                    {a.cta}
                    <ArrowRight size={16} className="transition-transform duration-300 group-hover:translate-x-1.5" />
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

const STATS = [
  { value: 15, suffix: "+", label: "Anos de experiência" },
  { value: 300, suffix: "+", label: "Empresas servidas" },
  { value: 11, suffix: "", label: "Províncias com entrega" },
  { value: 2000, suffix: "+", label: "Peças em catálogo" },
];

const VALUES = [
  { icon: ShieldCheck, title: "Qualidade garantida", text: "Peças originais e alternativas certificadas, testadas antes do envio." },
  { icon: Truck, title: "Logística nacional", text: "Entregas e transporte em todas as províncias, com prazos claros." },
  { icon: Wrench, title: "Conhecimento técnico", text: "Equipa com experiência prática de oficina, não apenas de vendas." },
  { icon: Users, title: "Relação de longo prazo", text: "Acompanhamos a manutenção da sua frota, não só uma venda pontual." },
];

export function StatsSection() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[480px] w-[480px] rounded-full bg-brand-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -left-32 h-[420px] w-[420px] rounded-full bg-brand-500/10 blur-3xl" />
      <Container className="relative">
        <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <Reveal variant="left">
            <Eyebrow light>Porquê a Albimaq</Eyebrow>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Nascemos na oficina. Sabemos o que custa uma máquina parada.
            </h2>
            <p className="mt-5 max-w-lg leading-relaxed text-white/65">
              A Albimaq começou no aluguer e manutenção de máquinas. Hoje juntamos peças, aluguer, transporte e reparação para que a
              sua obra não pare.
            </p>
            <Link href="/sobre" className="group mt-8 inline-flex items-center gap-2 text-sm font-bold text-brand-400 hover:text-brand-300">
              Conhecer a empresa <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-white/10">
            {STATS.map((s, i) => (
              <Reveal key={s.label} variant="zoom" delay={i * 100} className="bg-ink-900 p-7 sm:p-9">
                <p className="text-4xl font-black text-white sm:text-5xl">
                  <CountUp value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-2 text-sm text-white/55">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v, i) => (
            <Reveal key={v.title} delay={i * 90}>
              <div className="group h-full rounded-xl border border-white/10 bg-white/[0.03] p-6 transition-colors duration-300 hover:border-brand-500/50 hover:bg-white/[0.06]">
                <v.icon size={24} className="text-brand-400 transition-transform duration-300 group-hover:scale-110" />
                <h3 className="mt-4 font-bold">{v.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-white/55">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

const STEPS = [
  { icon: ClipboardList, title: "Pede a cotação", text: "Diga-nos o que precisa: peça, aluguer, transporte ou reparação. Pode juntar fotos." },
  { icon: FileText, title: "Recebe o preço", text: "Enviamos a cotação detalhada para a sua área de cliente e para o seu email." },
  { icon: Handshake, title: "Aceita online", text: "Aceite com um clique, tire dúvidas na conversa e descarregue o PDF." },
  { icon: Truck, title: "Entregamos", text: "Entregamos a peça, levamos a máquina ou a nossa equipa vai à obra." },
];

export function HowItWorksSection() {
  return (
    <section className="bg-ink-50/70 py-20 sm:py-24">
      <Container>
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="flex justify-center"><Eyebrow>Como funciona</Eyebrow></div>
          <h2 className="mt-4 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl">Do pedido à obra em 4 passos.</h2>
        </Reveal>

        <Reveal className="relative mt-14">
          <div className="absolute top-8 right-[12.5%] left-[12.5%] hidden h-0.5 bg-ink-200 lg:block">
            <div className="line-grow h-full bg-brand-500" />
          </div>
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} delay={200 + i * 180} className="text-center">
                <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-ink-50 bg-brand-600 text-white shadow-lg shadow-brand-600/25">
                  <s.icon size={26} />
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900 text-xs font-bold">
                    {i + 1}
                  </span>
                </span>
                <h3 className="mt-5 text-lg font-bold text-ink-900">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-[260px] text-sm leading-relaxed text-ink-500">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </Reveal>

        <Reveal delay={300} className="mt-12 text-center">
          <Link
            href="/cotacao"
            className="group inline-flex items-center gap-2 rounded-md bg-brand-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/25 transition-all hover:-translate-y-0.5 hover:bg-brand-500"
          >
            Começar o meu pedido <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </Container>
    </section>
  );
}

type Post = { id: string; slug: string; title: string; excerpt: string; coverImageUrl: string; publishedAt: Date };

export function NewsSection({ posts }: { posts: Post[] }) {
  if (posts.length === 0) return null;
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="flex items-end justify-between gap-6">
          <Reveal>
            <Eyebrow>Notícias e dicas</Eyebrow>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-ink-900 sm:text-4xl">Do nosso blog</h2>
          </Reveal>
          <Reveal delay={100}>
            <Link href="/blog" className="group hidden items-center gap-2 text-sm font-bold text-brand-600 sm:flex">
              Ver todas <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 120}>
              <Link href={`/blog/${p.slug}`} className="group block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-ink-100">
                  <Image src={p.coverImageUrl} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <p className="mt-4 text-xs font-semibold text-ink-400">{formatDate(p.publishedAt)}</p>
                <h3 className="mt-1 text-lg leading-snug font-bold text-ink-900 group-hover:text-brand-600">{p.title}</h3>
                <p className="mt-2 line-clamp-2 text-sm text-ink-500">{p.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ContactCtaSection({
  phone,
  phoneSecondary,
  address,
  hours,
  whatsappHref,
}: {
  phone: string;
  phoneSecondary: string;
  address: string;
  hours: string;
  whatsappHref: string;
}) {
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return (
    <section className="relative isolate overflow-hidden bg-ink-950 py-20 text-white sm:py-24">
      <Image src="/images/hero-photos/transporte.jpg" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink-950 via-ink-950/90 to-brand-950/70" />
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <Reveal variant="left">
            <Eyebrow light>Fale connosco</Eyebrow>
            <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">Tem uma máquina parada? Respondemos hoje.</h2>
            <p className="mt-5 max-w-lg leading-relaxed text-white/65">
              Envie o pedido online, ligue-nos ou escreva no WhatsApp. A nossa equipa técnica ajuda a identificar a peça ou o serviço certo.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cotacao" className="group flex items-center gap-2 rounded-md bg-brand-600 px-6 py-3.5 text-sm font-bold transition-all hover:-translate-y-0.5 hover:bg-brand-500">
                Pedir cotação <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-md bg-[#25d366] px-6 py-3.5 text-sm font-bold text-white transition-all hover:-translate-y-0.5">
                <MessageCircle size={18} /> WhatsApp
              </a>
            </div>
          </Reveal>

          <Reveal variant="right" delay={150} className="space-y-3">
            {[
              { icon: Phone, title: "Telefone", body: <><a href={`tel:${phone}`} className="hover:text-brand-300">{phone}</a> · <a href={`tel:${phoneSecondary}`} className="hover:text-brand-300">{phoneSecondary}</a></> },
              { icon: MapPin, title: "Onde estamos", body: <a href={mapHref} target="_blank" rel="noopener noreferrer" className="hover:text-brand-300">{address}</a> },
              { icon: Clock, title: "Horário", body: hours },
            ].map((c) => (
              <div key={c.title} className="flex gap-4 rounded-xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-600/20 text-brand-400">
                  <c.icon size={20} />
                </span>
                <div>
                  <p className="text-sm font-bold">{c.title}</p>
                  <p className="mt-0.5 text-sm text-white/65">{c.body}</p>
                </div>
              </div>
            ))}
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
