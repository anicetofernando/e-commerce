import "server-only";
import { cache } from "react";
import { revalidateTag, unstable_cache } from "next/cache";
import { decode, encode } from "@/lib/site-cache-codec";

const TAG = "site";

/** Tables shown to every visitor. Any change to one of them empties the memory below. */
const PUBLIC_MODELS = new Set([
  "SiteSettings", "Category", "Brand", "MachineModel", "Product", "ProductImage", "ProductSpec", "ProductCompatibility",
  "Review", "HeroSlide", "PromoBanner", "PartnerLogo", "BlogPost", "GalleryAlbum",
]);
const READS = /^(find|count|aggregate|groupBy)/;

/**
 * Remembers what every visitor sees alike, so that a page does not ask the
 * database for it again on each visit. Never for anything about one person.
 * A change made in the panel shows at once (see `forgetOnWrite`); one made
 * straight in the database takes up to five minutes.
 */
export function remembered<A extends unknown[], R>(name: string, read: (...args: A) => Promise<R>): (...args: A) => Promise<R> {
  const stored = unstable_cache(
    async (...args: A) => encode(await read(...args)),
    // Each release starts afresh: the shape of the data may have changed.
    [name, process.env.VERCEL_DEPLOYMENT_ID ?? "local"],
    { tags: [TAG], revalidate: 300 },
  );
  return cache(async (...args: A) => decode<R>(await stored(...args)));
}

/** Called by the database client on every operation. */
export function forgetOnWrite(model: string | undefined, operation: string) {
  if (!model || !PUBLIC_MODELS.has(model) || READS.test(operation)) return;
  try {
    revalidateTag(TAG, { expire: 0 });
  } catch {
    // Outside a request (scripts, tests) there is no memory to empty.
  }
}
