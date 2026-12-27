"use client";

import { createContext, useContext, useEffect, useMemo, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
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

/** Header button that switches the site between Portuguese and English. */
export function LanguageButton({ className, short = false }: { className?: string; short?: boolean }) {
  const lang = useLang();
  const router = useRouter();
  const [pending, start] = useTransition();
  const next: Lang = lang === "en" ? "pt" : "en";

  return (
    <button
      type="button"
      disabled={pending}
      lang={next === "en" ? "en" : "pt"}
      aria-label={next === "en" ? "View site in English" : "Ver o site em português"}
      onClick={() => {
        document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
        start(() => router.refresh());
      }}
      className={cn("flex items-center gap-1.5 font-semibold disabled:opacity-60", className)}
    >
      <Globe size={14} /> {short ? next.toUpperCase() : next === "en" ? "English" : "Português"}
    </button>
  );
}
