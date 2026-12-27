import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/ui/page-header";
import { NewsCard } from "@/components/blog/news-card";
import { getBlogPosts } from "@/lib/data";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const tr = await getT();
  return { title: tr("Notícias") };
}
export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const tr = await getT();
  const [lead, ...others] = await getBlogPosts();

  return (
    <div>
      <PageHeader title={tr("Notícias")} intro={tr("Novidades da empresa e conselhos da nossa oficina.")} />

      <Container className="py-10 sm:py-12">
        {lead ? <NewsCard post={lead} lead /> : <p className="text-ink-600">{tr("Ainda não há notícias publicadas.")}</p>}
        {others.length > 0 && (
          <section className="mt-12 border-t border-ink-200 pt-8">
            <h2 className="text-xl font-bold text-ink-900">{tr("Mais notícias")}</h2>
            <div className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((post) => (
                <NewsCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        )}
      </Container>
    </div>
  );
}
