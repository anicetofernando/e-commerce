"use client";

import { useActionState, useState } from "react";
import { keepValues } from "@/lib/keep-values";
import { Input, Select, Textarea, Label, FieldError, FormAlert } from "@/components/ui/field";
import { SubmitButton } from "@/components/ui/submit-button";
import { updateSiteSettings } from "@/actions/admin-settings";
import { HOME_STATS_COUNT, STAT_SOURCES, type HomeStat, type StatSource, type SystemFigures } from "@/lib/site-content";

type Settings = {
  companyName: string;
  phonePrimary: string;
  phoneSecondary: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  usdExchangeRate: number;
  foundedYear: number;
  homeStats: HomeStat[];
  footerAbout: string;
  facebookUrl: string;
  instagramUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
};

const SOCIALS = [
  { name: "facebookUrl", label: "Facebook", placeholder: "https://www.facebook.com/albimaq" },
  { name: "instagramUrl", label: "Instagram", placeholder: "https://www.instagram.com/albimaq" },
  { name: "linkedinUrl", label: "LinkedIn", placeholder: "https://www.linkedin.com/company/albimaq" },
  { name: "youtubeUrl", label: "YouTube", placeholder: "https://www.youtube.com/@albimaq" },
] as const;

export function SiteSettingsForm({ settings, figures }: { settings: Settings; figures: SystemFigures }) {
  const [state, formAction] = useActionState(updateSiteSettings, undefined);

  return (
    <form action={formAction} onReset={keepValues} className="max-w-2xl space-y-5 rounded-xl border border-ink-100 bg-white p-6">
      <FormAlert message={state?.message} tone={state?.errors ? "error" : "success"} />

      <div>
        <Label>Nome da Empresa</Label>
        <Input name="companyName" defaultValue={settings.companyName} required />
        <FieldError messages={state?.errors?.companyName} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Telefone Principal</Label>
          <Input name="phonePrimary" defaultValue={settings.phonePrimary} required />
          <FieldError messages={state?.errors?.phonePrimary} />
        </div>
        <div>
          <Label>Telefone Secundário</Label>
          <Input name="phoneSecondary" defaultValue={settings.phoneSecondary} />
        </div>
        <div>
          <Label>WhatsApp</Label>
          <Input name="whatsapp" defaultValue={settings.whatsapp} placeholder={settings.phonePrimary} />
        </div>
        <div>
          <Label>Email</Label>
          <Input name="email" type="email" defaultValue={settings.email} required />
          <FieldError messages={state?.errors?.email} />
        </div>
      </div>

      <div>
        <Label>Morada</Label>
        <Textarea name="address" defaultValue={settings.address} required className="min-h-20" />
        <FieldError messages={state?.errors?.address} />
      </div>

      <div>
        <Label>Horário de Funcionamento</Label>
        <Input name="hours" defaultValue={settings.hours} required />
        <FieldError messages={state?.errors?.hours} />
      </div>

      <div>
        <Label>Taxa de Câmbio (MZN por 1 USD)</Label>
        <Input name="usdExchangeRate" type="number" min="0" step="0.0001" defaultValue={settings.usdExchangeRate} required />
        <p className="mt-1 text-xs text-ink-400">
          Usada para converter o total da encomenda para USD no pagamento por cartão internacional (Stripe não liquida em MZN).
        </p>
        <FieldError messages={state?.errors?.usdExchangeRate} />
      </div>

      <fieldset className="space-y-3 border-t border-ink-100 pt-5">
        <legend className="text-sm font-bold text-ink-900">Números da empresa</legend>
        <p className="text-xs text-ink-400">
          Aparecem na página Sobre Nós. Com “Automático” ligado, o site usa o número que o sistema conta. Desligado, usa o número escrito à mão.
          Deixe a descrição vazia para esconder uma linha.
        </p>
        <div className="max-w-60">
          <Label htmlFor="foundedYear">Ano em que a empresa começou</Label>
          <Input id="foundedYear" name="foundedYear" type="number" min="1900" max={new Date().getFullYear()} step="1" defaultValue={settings.foundedYear || ""} placeholder="Ex.: 2009" />
          <p className="mt-1 text-xs text-ink-400">Os anos da empresa passam a contar-se sozinhos todos os anos.</p>
          <FieldError messages={state?.errors?.foundedYear} />
        </div>
        {Array.from({ length: HOME_STATS_COUNT }, (_, i) => (
          <StatRow key={i} index={i} stat={settings.homeStats[i]} figures={figures} />
        ))}
        <FieldError messages={state?.errors?.homeStats} />
      </fieldset>

      <fieldset className="space-y-4 border-t border-ink-100 pt-5">
        <legend className="text-sm font-bold text-ink-900">Redes sociais</legend>
        <p className="text-xs text-ink-400">Cole o endereço da página. As que ficarem vazias não aparecem no site.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {SOCIALS.map((s) => (
            <div key={s.name}>
              <Label>{s.label}</Label>
              <Input name={s.name} type="url" defaultValue={settings[s.name]} placeholder={s.placeholder} />
              <FieldError messages={state?.errors?.[s.name]} />
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2 border-t border-ink-100 pt-5">
        <legend className="text-sm font-bold text-ink-900">Texto do rodapé</legend>
        <Textarea name="footerAbout" defaultValue={settings.footerAbout} maxLength={400} className="min-h-20" />
        <p className="text-xs text-ink-400">Uma ou duas frases sobre a empresa, por baixo do logótipo no rodapé.</p>
        <FieldError messages={state?.errors?.footerAbout} />
      </fieldset>

      <SubmitButton>Guardar Definições</SubmitButton>
    </form>
  );
}

/** One figure: typed by hand, or counted by the system when "Automático" is on. */
function StatRow({ index: i, stat, figures }: { index: number; stat?: HomeStat; figures: SystemFigures }) {
  const [source, setSource] = useState<StatSource | "">(stat?.source ?? "");
  const [auto, setAuto] = useState(stat?.auto ?? false);
  const counted = source ? figures[source] : null;
  return (
    <div className="space-y-3 rounded-lg border border-ink-100 bg-ink-50/50 p-3">
      <div className="grid grid-cols-[1fr_70px] gap-3 sm:grid-cols-[110px_70px_1fr]">
        <Input name={`stat_value_${i}`} type="number" min="0" step="1" defaultValue={stat?.value ?? ""} aria-label={`Número ${i + 1}, escrito à mão`} placeholder="300" />
        <Input name={`stat_suffix_${i}`} defaultValue={stat?.suffix ?? ""} maxLength={4} aria-label={`Sinal ${i + 1}`} placeholder="+" />
        <Input
          name={`stat_label_${i}`}
          defaultValue={stat?.label ?? ""}
          maxLength={60}
          aria-label={`Descrição ${i + 1}`}
          placeholder="Empresas servidas"
          className="col-span-2 sm:col-span-1"
        />
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <label className="flex items-center gap-2 font-semibold text-ink-700">
          <input type="checkbox" name={`stat_auto_${i}`} checked={auto && Boolean(source)} disabled={!source} onChange={(e) => setAuto(e.target.checked)} className="h-4 w-4 accent-brand-600" />
          Automático
        </label>
        <div className="w-52"><Select name={`stat_source_${i}`} value={source} onChange={(e) => setSource(e.target.value as StatSource | "")} aria-label={`O que o sistema conta na linha ${i + 1}`}>
          <option value="">Não contar</option>
          {Object.entries(STAT_SOURCES).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </Select></div>
        {source && (
          <span className="text-xs text-ink-500">
            {counted === null ? "Escreva o ano em que a empresa começou." : <>O sistema conta agora: <strong className="text-ink-900">{counted}</strong></>}
          </span>
        )}
      </div>
    </div>
  );
}
