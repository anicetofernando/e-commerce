"use client";

import { useT } from "@/components/i18n";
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
  const tr = useT();
  const rows = describeQuoteDetails(type, details);
  return (
    <div className="space-y-3 text-sm">
      {rows.length > 0 && (
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-x-6 gap-y-3">
          {rows.map((r) => (
            <div key={r.label} className="min-w-0">
              <dt className="text-xs text-ink-500">{tr(r.label)}</dt>
              <dd className="font-medium break-words text-ink-900">{tr(r.value)}</dd>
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
              <img src={url} alt={`${tr("Foto")} ${i + 1}`} className="h-full w-full object-cover" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
