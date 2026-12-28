"use client";

import { useActionState, useState } from "react";
import { Check, Phone, RotateCcw } from "lucide-react";
import { FieldError, FormAlert, Input } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { saveSiteColors } from "@/actions/admin-settings";
import { keepValues } from "@/lib/keep-values";
import { brandTones, DEFAULT_COLORS, HEX, inkTones, readTheme, themeVariables, type SiteTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Key = keyof SiteTheme;
const CHOICES: { key: Key; title: string; where: string; ideas: [string, string][] }[] = [
  {
    key: "brand",
    title: "Cor principal",
    where: "Botões, ligações e barra do menu.",
    ideas: [["Laranja da Albimaq", DEFAULT_COLORS.brand], ["Vermelho", "#c81e1e"], ["Azul", "#1d4ed8"], ["Verde", "#15803d"], ["Castanho", "#92400e"]],
  },
  {
    key: "ink",
    title: "Cor escura",
    where: "Barra do topo, rodapé, faixas escuras e títulos.",
    ideas: [["Azul-escuro da Albimaq", DEFAULT_COLORS.ink], ["Preto", "#111111"], ["Cinzento-escuro", "#27272a"], ["Verde-escuro", "#12372a"], ["Castanho-escuro", "#33200f"]],
  },
];

export function SiteColorsForm({ theme }: { theme: SiteTheme }) {
  const [state, action] = useActionState(saveSiteColors, undefined);
  const [colors, setColors] = useState({ brand: theme.brand || DEFAULT_COLORS.brand, ink: theme.ink || DEFAULT_COLORS.ink });
  const set = (key: Key, value: string) => setColors((c) => ({ ...c, [key]: value.trim().toLowerCase() }));

  const chosen = readTheme(colors);
  const used = { brand: brandTones(chosen.brand)[600], ink: inkTones(chosen.ink)[900] };
  const original = colors.brand === DEFAULT_COLORS.brand && colors.ink === DEFAULT_COLORS.ink;

  return (
    <form action={action} onReset={keepValues} className="grid items-start gap-6 xl:grid-cols-2">
      {state?.message && <div className="xl:col-span-2"><FormAlert message={state.message} tone="success" /></div>}
      <div className="space-y-6">
        {CHOICES.map(({ key, title, where, ideas }) => {
          const valid = HEX.test(colors[key]);
          return (
            <fieldset key={key} id={`cor-${key}`} className="rounded-xl border border-ink-100 bg-white p-5">
              <legend className="sr-only">{title}</legend>
              <h2 className="font-bold text-ink-900">{title}</h2>
              <p className="mt-0.5 text-sm text-ink-600">{where}</p>
              <div className="mt-4 flex items-center gap-3">
                <input
                  type="color"
                  value={valid ? colors[key] : used[key]}
                  onChange={(e) => set(key, e.target.value)}
                  aria-label={`${title}: escolher qualquer cor`}
                  className="h-12 w-16 shrink-0 cursor-pointer rounded-md border border-ink-200 bg-white p-1"
                />
                <Input name={key} value={colors[key]} onChange={(e) => set(key, e.target.value)} maxLength={7} spellCheck={false} aria-label={`${title}: código da cor`} className="w-32" />
              </div>
              <FieldError messages={valid ? undefined : ["Escreva a cor assim: #e04a00."]} />
              {valid && used[key] !== colors[key] && (
                <p className="mt-2 flex items-center gap-2 text-sm text-ink-600">
                  <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded border border-ink-200" style={{ background: used[key] }} />
                  Esta cor é clara demais para letras brancas. O site usa este tom mais escuro.
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2.5">
                {ideas.map(([name, hex]) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => set(key, hex)}
                    title={name}
                    aria-label={name}
                    aria-pressed={colors[key] === hex}
                    className={cn("flex h-11 w-11 items-center justify-center rounded-md text-white ring-offset-2", colors[key] === hex && "ring-2 ring-ink-900")}
                    style={{ background: hex }}
                  >
                    {colors[key] === hex && <Check size={18} aria-hidden="true" />}
                  </button>
                ))}
              </div>
            </fieldset>
          );
        })}
      </div>

      <Example variables={themeVariables(chosen, true)} />

      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton>Guardar cores</SubmitButton>
        <button
          type="button"
          onClick={() => setColors(DEFAULT_COLORS)}
          disabled={original}
          className="flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold text-ink-700 hover:bg-ink-100 disabled:opacity-40"
        >
          <RotateCcw size={16} /> Voltar às cores da Albimaq
        </button>
      </div>
    </form>
  );
}

/** A small piece of the site painted with the colours being chosen. Nothing in it can be used. */
function Example({ variables }: { variables: Record<string, string> }) {
  return (
    <section id="exemplo-cores" aria-label="Exemplo" className="xl:sticky xl:top-6">
      <h2 className="mb-3 font-bold text-ink-900">Exemplo</h2>
      <div inert style={variables as React.CSSProperties} className="overflow-hidden rounded-xl border border-ink-200 bg-white text-ink-900">
        <div className="flex items-center gap-2 bg-ink-950 px-5 py-2 text-xs text-ink-200">
          <Phone size={13} className="text-brand-400" /> +258 84 222 7299
        </div>
        <div className="flex items-center gap-5 bg-brand-600 px-5 text-sm font-semibold text-white">
          <span className="bg-brand-700 px-3 py-3">Categorias</span>
          <span>Início</span>
          <span>Serviços</span>
          <span className="max-sm:hidden">Contacto</span>
        </div>
        <div className="px-5 py-7">
          <p className="text-2xl leading-tight font-bold">
            A máquina que precisa, <span className="text-brand-600">quando precisa.</span>
          </p>
          <p className="mt-2 text-sm text-ink-600">Peças, aluguer, transporte e manutenção.</p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
            <span className="rounded-md bg-brand-600 px-4 py-2.5 text-white">Pedir Cotação</span>
            <span className="rounded-md border border-ink-200 px-4 py-2.5">Ver Loja</span>
          </div>
          <p className="mt-5 rounded-md bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">Respondemos ao seu pedido por email.</p>
        </div>
        <div className="bg-ink-900 px-5 py-5 text-sm text-ink-300">
          <p className="font-bold text-white">Albimaq, Lda.</p>
          <p className="mt-1">Beira, Moçambique · <span className="text-brand-400">loja.albimaq.co.mz</span></p>
        </div>
      </div>
    </section>
  );
}
