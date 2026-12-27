"use client";

import { createContext, useContext, useEffect, useMemo, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { LANG_COOKIE, makeTranslate, type Dictionary, type Lang, type Translate } from "@/lib/i18n/shared";

const I18nContext = createContext<{ lang: Lang; tr: Translate }>({ lang: "pt", tr: makeTranslate(null) });

/** Gives the client components the language of the page. The dictionary only travels in English. */
export function I18nProvider({ lang, dictionary, children }: { lang: Lang; dictionary: Dictionary | null; children: ReactNode }) {
  const value = useMemo(() => ({ lang, tr: makeTranslate(dictionary) }), [lang, dictionary]);
  useEffect(() => {
    document.documentElement.lang = lang === "en" ? "en" : "pt-MZ";
  }, [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useT = () => useContext(I18nContext).tr;
export const useLang = () => useContext(I18nContext).lang;

const LANGUAGES: { lang: Lang; label: string; name: string }[] = [
  { lang: "pt", label: "PT", name: "Português" },
  { lang: "en", label: "EN", name: "English" },
];

/** PT and EN side by side in the header, with the one in use marked. */
export function LanguageSwitch({ dark = false, className }: { /** On the dark top bar. */ dark?: boolean; className?: string }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div role="group" aria-label="Idioma / Language" className={cn("flex items-center", pending && "opacity-60", className)}>
      {LANGUAGES.map((l, i) => {
        const active = l.lang === lang;
        return (
          <button
            key={l.lang}
            type="button"
            lang={l.lang}
            aria-label={l.name}
            aria-pressed={active}
            disabled={pending}
            onClick={() => {
              if (active) return;
              document.cookie = `${LANG_COOKIE}=${l.lang}; path=/; max-age=31536000; samesite=lax`;
              start(() => router.refresh());
            }}
            className={cn(
              "h-full px-2",
              i > 0 && (dark ? "border-l border-white/25" : "border-l border-ink-200"),
              active ? (dark ? "font-bold text-white" : "font-bold text-brand-600") : dark ? "text-white/60 hover:text-white" : "text-ink-500 hover:text-ink-900",
            )}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
