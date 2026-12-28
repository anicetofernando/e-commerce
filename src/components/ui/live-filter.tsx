"use client";

import { useEffect, useRef, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, Search } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Search box and lists that filter the page by themselves: while typing, and
 * as soon as something is chosen. The address keeps what is chosen, so the
 * page can be shared or refreshed; the page itself never reloads.
 */
export function LiveFilter({
  placeholder,
  selects = [],
  className,
}: {
  placeholder: string;
  selects?: { name: string; label: string; options: { value: string; label: string }[] }[];
  className?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Filters cleared elsewhere on the page are cleared here too, but never under the person's typing.
  useEffect(() => {
    for (const field of form.current?.querySelectorAll<HTMLInputElement | HTMLSelectElement>("[name]") ?? []) {
      if (field !== document.activeElement) field.value = searchParams.get(field.name) ?? "";
    }
  }, [searchParams]);
  useEffect(() => () => clearTimeout(timer.current), []);

  function apply() {
    clearTimeout(timer.current);
    if (!form.current) return;
    const before = new URLSearchParams(window.location.search);
    const params = new URLSearchParams(before);
    for (const [name, value] of new FormData(form.current)) {
      const text = String(value).trim();
      if (text) params.set(name, text);
      else params.delete(name);
    }
    params.delete("pagina");
    start(() => router.replace(params.size > 0 ? `${pathname}?${params}` : pathname, { scroll: false }));
  }

  return (
    <form
      ref={form}
      role="search"
      aria-busy={pending}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
      onChange={(e) => {
        clearTimeout(timer.current);
        if (e.target instanceof HTMLSelectElement) apply();
        else timer.current = setTimeout(apply, 300);
      }}
      className={cn("flex flex-wrap gap-3", className)}
    >
      <div className="relative min-w-48 flex-1">
        <input
          type="search"
          name="q"
          defaultValue={searchParams.get("q") ?? ""}
          placeholder={placeholder}
          aria-label={placeholder}
          autoComplete="off"
          className="h-10 w-full rounded-md border border-ink-200 bg-white pr-3 pl-9 text-sm outline-none focus:border-brand-500"
        />
        {pending ? (
          <LoaderCircle size={16} className="absolute top-1/2 left-3 -translate-y-1/2 animate-spin text-brand-600" />
        ) : (
          <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
        )}
      </div>
      {selects.map((s) => (
        <select
          key={s.name}
          name={s.name}
          aria-label={s.label}
          defaultValue={searchParams.get(s.name) ?? ""}
          className="h-10 max-w-full rounded-md border border-ink-200 bg-white px-3 text-sm outline-none focus:border-brand-500"
        >
          <option value="">{s.label}</option>
          {s.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ))}
    </form>
  );
}
