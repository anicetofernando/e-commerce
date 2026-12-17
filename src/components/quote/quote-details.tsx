import { describeQuoteDetails } from "@/lib/quote";
import type { QuoteType } from "@/generated/prisma/enums";

/** Answers, description and photos of a quote request (account and admin). */
export function QuoteDetails({
  type,
  details,
  description,
  images,
}: {
  type: QuoteType;
  details: unknown;
  description: string | null;
  images: string[];
}) {
  const rows = describeQuoteDetails(type, details);
  return (
    <div className="space-y-3 text-sm">
      {rows.length > 0 && (
        <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {rows.map((r) => (
            <div key={r.label} className="flex gap-2">
              <dt className="text-ink-500">{r.label}:</dt>
              <dd className="font-medium text-ink-900">{r.value}</dd>
            </div>
          ))}
        </dl>
      )}
      {description && <p className="whitespace-pre-line text-ink-700">{description}</p>}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url, i) => (
            <a key={url} href={url} target="_blank" rel="noreferrer" className="block h-20 w-20 overflow-hidden rounded-md border border-ink-200 bg-ink-50">
              {/* eslint-disable-next-line @next/next/no-img-element -- photos stored on the company's own hosting */}
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
