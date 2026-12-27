import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/container";
import { NewsCard } from "@/components/blog/news-card";
import { FacebookIcon, WhatsAppIcon } from "@/components/layout/social-icons";
import { getBlogPostBySlug, getBlogPosts } from "@/lib/data";
import { getSiteUrl } from "@/lib/email";
import { newsBlocks, newsDate, newsPhoto } from "@/lib/news";
import { getLang, getT } from "@/lib/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  const tr = await getT();
  const [title, description] = [tr(post.title), tr(post.excerpt)];
  return {
    title,
    description,
    openGraph: { type: "article", title, description, images: [new URL(newsPhoto(post.coverImageUrl), getSiteUrl()).href], publishedTime: post.publishedAt.toISOString() },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const [tr, lang] = [await getT(), await getLang()];
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) notFound();
  const others = (await getBlogPosts(4)).filter((p) => p.id !== post.id).slice(0, 3);
  const url = `${getSiteUrl()}/blog/${post.slug}`;
  const share = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodeURIComponent(`${tr(post.title)} ${url}`)}`, Icon: WhatsAppIcon },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, Icon: FacebookIcon },
  ];

  return (
    <Container className="py-8 sm:py-10">
      <article className="mx-auto max-w-3xl">
        <nav aria-label={tr("Localização")} className="text-xs text-ink-500">
          <Link href="/" className="hover:text-brand-600">{tr("Início")}</Link> /{" "}
          <Link href="/blog" className="hover:text-brand-600">{tr("Notícias")}</Link>
        </nav>
        {post.category && <p className="mt-6 font-bold text-brand-600">{tr(post.category)}</p>}
        <h1 className="mt-2 text-3xl leading-tight font-bold text-ink-900 sm:text-4xl">{tr(post.title)}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-600 sm:text-xl">{tr(post.excerpt)}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-y border-ink-100 py-3 text-sm text-ink-600">
          <p>
            <span className="font-semibold text-ink-900">{tr(post.author)}</span>
            <br />
            <time dateTime={post.publishedAt.toISOString()}>{newsDate(post.publishedAt, lang)}</time>
          </p>
          <p className="flex items-center gap-1">
            <span className="mr-1">{tr("Partilhar")}</span>
            {share.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-10 w-10 items-center justify-center rounded-md text-ink-600 hover:bg-ink-50 hover:text-brand-600">
                <s.Icon size={20} />
              </a>
            ))}
          </p>
        </div>

        <div className="relative mt-8 aspect-video overflow-hidden rounded-md bg-ink-100">
          <Image src={newsPhoto(post.coverImageUrl)} alt={tr(post.title)} fill priority sizes="(min-width:800px) 768px, 100vw" className="object-cover" />
        </div>

        <div className="mt-8 space-y-5 text-lg leading-relaxed text-ink-800">
          {newsBlocks(post.content).map((b, i) =>
            b.kind === "h" ? (
              <h2 key={i} className="pt-3 text-xl font-bold text-ink-900 sm:text-2xl">{tr(b.text)}</h2>
            ) : b.kind === "list" ? (
              <ul key={i} className="list-disc space-y-2 pl-6">
                {b.items.map((t, n) => <li key={n}>{tr(t)}</li>)}
              </ul>
            ) : (
              <p key={i}>{tr(b.text)}</p>
            ),
          )}
        </div>
      </article>

      {others.length > 0 && (
        <section className="mt-14 border-t border-ink-200 pt-8">
          <h2 className="text-xl font-bold text-ink-900">{tr("Mais notícias")}</h2>
          <div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((p) => <NewsCard key={p.id} post={p} />)}
          </div>
        </section>
      )}
    </Container>
  );
}
