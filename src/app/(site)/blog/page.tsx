import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { getBlogPosts } from "@/lib/data";
import { formatDate } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Notícias") };
}
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const tr = await getT();
  const posts = await getBlogPosts();

  return (
    <div>
      <PageHeader title={tr("Notícias")} intro={tr("Dicas de manutenção e guias de compatibilidade para equipamento pesado.")} />

      <Container className="py-14">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group overflow-hidden rounded-lg border border-ink-100 bg-white transition-shadow hover:shadow-lg hover:shadow-ink-900/5"
            >
              <div className="relative aspect-video bg-ink-50">
                <Image src={post.coverImageUrl} alt={tr(post.title)} fill sizes="360px" className="object-contain p-8" />
              </div>
              <div className="p-5">
                <p className="text-xs text-ink-400">{formatDate(post.publishedAt)} · {post.author}</p>
                <h2 className="mt-1.5 line-clamp-2 text-base font-bold text-ink-900 group-hover:text-brand-600">
                  {tr(post.title)}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm text-ink-500">{post.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </Container>
    </div>
  );
}
