"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { saveConsent } from "@/actions/consent";
import { Button } from "@/components/ui/button";
import { useT } from "@/components/i18n";
import { OPEN_CONSENT, type Consent } from "@/lib/consent";

/** Asks once about optional cookies; the link in the footer opens it again. */
export function CookieNotice({ answered }: { answered: boolean }) {
  const tr = useT();
  const [open, setOpen] = useState(!answered);
  const [pending, start] = useTransition();

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT, show);
    return () => window.removeEventListener(OPEN_CONSENT, show);
  }, []);

  if (!open) return null;
  const choose = (choice: Consent) =>
    start(async () => {
      await saveConsent(choice);
      setOpen(false);
    });

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-lg border border-ink-200 bg-white p-4 shadow-xl sm:right-auto sm:left-5 sm:bottom-5 sm:max-w-sm sm:p-5"
    >
      <h2 className="font-bold text-ink-900">{tr("Cookies neste site")}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
        {tr("Usamos cookies essenciais para o site funcionar. Com a sua autorização, contamos também de que província vêm as visitas, sem o identificar.")}{" "}
        <Link href="/politica-privacidade" className="font-semibold text-brand-600 hover:underline">{tr("Saber mais")}</Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button size="sm" variant="outline" className="h-10 justify-center" disabled={pending} onClick={() => choose("essenciais")}>{tr("Rejeitar")}</Button>
        <Button size="sm" className="h-10 justify-center" disabled={pending} onClick={() => choose("todos")}>{tr("Aceitar")}</Button>
      </div>
    </section>
  );
}

export function CookieSettingsLink({ className }: { className?: string }) {
  const tr = useT();
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))}>
      {tr("Cookies")}
    </button>
  );
}
