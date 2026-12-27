import Image from "next/image";
import Link from "next/link";
import { newsDate, newsPhoto } from "@/lib/news";
import { getLang, getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

type Post = { slug: string; title: string; excerpt: string; category: string; coverImageUrl: string; publishedAt: Date };

/** A news story with its photo; the lead one takes the full width at the top of the page. */
export async function NewsCard({ post, lead = false }: { post: Post; lead?: boolean }) {
  const [tr, lang] = [await getT(), await getLang()];
  const Title = lead ? "h2" : "h3";
  return (
    <article className={cn("group relative", lead && "grid gap-5 lg:grid-cols-[3fr_2fr] lg:gap-8")}>
      <div className={cn("relative overflow-hidden rounded-md bg-ink-100", lead ? "aspect-video lg:aspect-[16/10]" : "aspect-[3/2]")}>
        <Image
          src={newsPhoto(post.coverImageUrl)}
          alt=""
          fill
          priority={lead}
          sizes={lead ? "(min-width:1024px) 640px, 100vw" : "(min-width:1024px) 340px, (min-width:640px) 50vw, 100vw"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>
      <div className={cn(lead ? "lg:self-center" : "mt-4")}>
        <p className="text-sm text-ink-500">
          {post.category && <span className="font-bold text-brand-600">{tr(post.category)} · </span>}
          <time dateTime={post.publishedAt.toISOString()}>{newsDate(post.publishedAt, lang)}</time>
        </p>
        <Title className={cn("mt-2 leading-tight font-bold text-ink-900 group-hover:text-brand-700", lead ? "text-2xl sm:text-3xl lg:text-4xl" : "text-lg")}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{tr(post.title)}</Link>
        </Title>
        <p className={cn("mt-2 leading-relaxed text-ink-600", lead ? "sm:text-lg" : "line-clamp-3")}>{tr(post.excerpt)}</p>
      </div>
    </article>
  );
}
