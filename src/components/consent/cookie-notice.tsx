"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { saveConsent } from "@/actions/consent";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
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
      id="aviso-cookies"
      aria-label="Cookies"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgb(0_0_0/0.08)]"
    >
      <Container className="flex flex-col gap-3 py-4 md:flex-row md:items-center md:gap-8">
        <p className="flex-1 text-sm leading-relaxed text-ink-700">
          {tr("Este site usa cookies essenciais para funcionar. Se aceitar, usamos também cookies opcionais para saber de que província vêm as visitas.")}{" "}
          <Link href="/politica-privacidade" className="font-semibold text-brand-600 hover:underline">{tr("Política de Privacidade")}</Link>
        </p>
        <div className="grid shrink-0 grid-cols-2 gap-3 md:w-64">
          <Button size="sm" variant="outline" className="h-11 justify-center" disabled={pending} onClick={() => choose("essenciais")}>{tr("Rejeitar")}</Button>
          <Button size="sm" className="h-11 justify-center" disabled={pending} onClick={() => choose("todos")}>{tr("Aceitar")}</Button>
        </div>
      </Container>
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
