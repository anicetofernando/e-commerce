"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarCheck,
  Camera,
  Check,
  Cog,
  Loader2,
  Package,
  Pencil,
  Route,
  Truck,
  User,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { submitQuote } from "@/actions/quotes";
import { Input, Label, Select, Textarea, FieldError, FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { MAX_QUOTE_IMAGES, QUOTE_FIELDS, QUOTE_TYPES } from "@/lib/quote";
import type { QuoteType } from "@/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { resizeImage } from "./resize-image";
import { useT } from "@/components/i18n";

type Photo = { id: string; blob: Blob; preview: string; name: string };
type Errors = Partial<Record<string, string[]>>;

export type QuoteFormDefaults = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
  taxId?: string;
  province?: string;
  city?: string;
  address?: string;
};

const STEPS = ["Serviço", "Detalhes", "Contactos", "Rever e enviar"] as const;

const TYPE_ICONS: Record<QuoteType, LucideIcon> = {
  VENDA: Cog,
  ALUGUER: Truck,
  REPARACAO: Wrench,
  MANUTENCAO: CalendarCheck,
  TRANSPORTE: Route,
};

/** Which step holds each field, to send the customer back to the first error. */
const FIELD_STEP: Record<string, number> = {
  type: 0,
  description: 1,
  images: 1,
  name: 2,
  email: 2,
  phone: 2,
  company: 2,
  taxId: 2,
  province: 2,
  city: 2,
  address: 2,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function QuoteForm({
  initialType,
  product,
  chosen,
  defaults,
  provinces,
  signedIn,
  photosEnabled,
}: {
  initialType: QuoteType | null;
  product: { slug: string; name: string; image: string | null } | null;
  /** Machine, vehicle or trade clicked on in a service page. */
  chosen: { name: string; note: string; image: string | null; equipment: boolean } | null;
  defaults: QuoteFormDefaults;
  provinces: { value: string; label: string }[];
  signedIn: boolean;
  photosEnabled: boolean;
}) {
  const tr = useT();
  const [state, dispatch] = useActionState(submitQuote, undefined);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const [type, setType] = useState<QuoteType | null>(initialType);
  const [step, setStep] = useState(initialType ? 1 : 0);
  const [reached, setReached] = useState(initialType ? 1 : 0);
  const [isCompany, setIsCompany] = useState(Boolean(defaults.company));
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [preparing, setPreparing] = useState(false);
  const [localErrors, setLocalErrors] = useState<Errors>({});
  const [review, setReview] = useState<Record<string, string>>({});

  const errors: Errors = { ...(state?.errors ?? {}), ...localErrors };
  const v = (name: string, fallback = "") => state?.values?.[name] ?? fallback;

  // A server-side error sends the customer back to the step that holds it
  // (adjusted during render when a new result arrives, not in an effect).
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    const fields = Object.keys(state?.errors ?? {});
    if (fields.length > 0) {
      setLocalErrors({});
      setStep(Math.min(...fields.map((f) => FIELD_STEP[f] ?? 3)));
    }
  }

  function goTo(next: number) {
    setStep(next);
    setReached((r) => Math.max(r, next));
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chooseType(t: QuoteType) {
    setType(t);
    goTo(1);
  }

  function readForm() {
    const out: Record<string, string> = {};
    new FormData(formRef.current!).forEach((value, key) => {
      if (typeof value === "string") out[key] = value.trim();
    });
    return out;
  }

  function validateContacts(values: Record<string, string>): Errors {
    const e: Errors = {};
    if ((values.name ?? "").length < 2) e.name = ["Indique o seu nome."];
    if (!EMAIL_RE.test(values.email ?? "")) e.email = ["Introduza um email válido."];
    if ((values.phone ?? "").replace(/\D/g, "").length < 9) e.phone = ["Introduza um número de telefone válido."];
    if (!values.province) e.province = ["Escolha a província."];
    if ((values.city ?? "").length < 2) e.city = ["Indique a cidade ou distrito."];
    if (isCompany && !values.company) e.company = ["Indique o nome da empresa."];
    if (isCompany && values.taxId && !/^\d{9}$/.test(values.taxId)) e.taxId = ["O NUIT tem 9 dígitos."];
    return e;
  }

  function next() {
    const values = readForm();
    if (step === 2) {
      const e = validateContacts(values);
      setLocalErrors(e);
      if (Object.keys(e).length > 0) return;
    }
    setReview(values);
    goTo(step + 1);
  }

  async function addPhotos(list: FileList | null) {
    if (!list) return;
    setPreparing(true);
    const room = MAX_QUOTE_IMAGES - photos.length;
    const picked = Array.from(list)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, room);
    const ready: Photo[] = [];
    for (const file of picked) {
      const blob = await resizeImage(file);
      ready.push({ id: crypto.randomUUID(), blob, preview: URL.createObjectURL(blob), name: file.name });
    }
    setPhotos((prev) => [...prev, ...ready]);
    setPreparing(false);
  }

  function removePhoto(id: string) {
    setPhotos((prev) => {
      const gone = prev.find((p) => p.id === id);
      if (gone) URL.revokeObjectURL(gone.preview);
      return prev.filter((p) => p.id !== id);
    });
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 3) {
      next();
      return;
    }
    const formData = new FormData(event.currentTarget);
    formData.delete("photoPicker");
    photos.forEach((p, i) => formData.append("images", p.blob, `foto-${i + 1}.jpg`));
    startTransition(() => dispatch(formData));
  }

  const typeInfo = QUOTE_TYPES.find((t) => t.value === type);
  const fields = type ? QUOTE_FIELDS[type] : [];
  const answered = fields.filter((f) => review[`d_${f.name}`]);
  const provinceLabel = provinces.find((p) => p.value === review.province)?.label;

  return (
    <div ref={topRef} className="scroll-mt-44">
      {/* Progress */}
      <ol className="mb-8 grid grid-cols-4 gap-2">
        {STEPS.map((label, i) => {
          const done = i < step;
          const current = i === step;
          const clickable = i <= reached && i !== step && !isPending;
          return (
            <li key={label}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => goTo(i)}
                aria-current={current ? "step" : undefined}
                className={cn(
                  "w-full border-t-4 pt-2 text-left transition-colors",
                  current ? "border-brand-600" : done ? "border-brand-300" : "border-ink-100",
                  clickable && "hover:border-brand-500",
                )}
              >
                <span className={cn("block text-xs font-semibold", current ? "text-brand-600" : "text-ink-400")}>
                  {tr("Passo ")}{i + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-sm font-bold sm:block",
                    current ? "text-ink-900" : done ? "text-ink-700" : "text-ink-400",
                  )}
                >
                  {tr(label)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {chosen && type === initialType && (
        <div className="mb-6 flex items-center gap-4 rounded-lg border border-ink-100 bg-ink-50/60 p-3">
          {chosen.image && (
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md bg-white">
              <Image src={chosen.image} alt="" fill sizes="112px" className={/\.(png|webp)$/.test(chosen.image) ? "object-contain p-1" : "object-cover"} />
            </div>
          )}
          <div className="text-sm">
            <p className="text-ink-500">{tr("Pedido de cotação para")}</p>
            <p className="text-base font-bold text-ink-900">{tr(chosen.name)}</p>
            {chosen.note && <p className="text-ink-600">{tr(chosen.note)}</p>}
          </div>
        </div>
      )}

      {product && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-ink-100 bg-ink-50/60 p-3">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md bg-white">
            {product.image ? (
              <Image src={product.image} alt={product.name} fill sizes="56px" className="object-contain p-1" />
            ) : (
              <Package className="m-4 text-ink-300" size={24} />
            )}
          </div>
          <div className="text-sm">
            <p className="text-xs text-ink-500">{tr("Pedido de cotação para")}</p>
            <p className="font-semibold text-ink-900">{product.name}</p>
          </div>
        </div>
      )}

      <form ref={formRef} onSubmit={onSubmit} noValidate>
        {state?.message && step === 3 && <FormAlert message={state.message} tone="error" />}

        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        {product && <input type="hidden" name="productSlug" value={product.slug} />}
        {type && <input type="hidden" name="type" value={type} />}

        {/* Step 1: service */}
        <section className={cn(step !== 0 && "hidden")}>
          <h2 className="text-xl font-bold text-ink-900">{tr("O que precisa?")}</h2>
          <p className="mb-5 text-sm text-ink-500">{tr("Escolha o serviço. A seguir pedimos só os detalhes desse serviço.")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {QUOTE_TYPES.map((t) => {
              const Icon = TYPE_ICONS[t.value];
              const selected = type === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => chooseType(t.value)}
                  className={cn(
                    "group flex items-center gap-4 rounded-xl border bg-white p-4 text-left transition-all",
                    selected ? "border-brand-500 ring-2 ring-brand-500/30" : "border-ink-200 hover:border-brand-400 hover:shadow-sm",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                      selected ? "bg-brand-600 text-white" : "bg-brand-50 text-brand-600 group-hover:bg-brand-100",
                    )}
                  >
                    <Icon size={24} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-ink-900">{tr(t.label)}</span>
                    <span className="block text-sm text-ink-500">{tr(t.hint)}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-ink-300 group-hover:text-brand-600" />
                </button>
              );
            })}
          </div>
          <FieldError messages={errors.type} />
        </section>

        {/* Step 2: details */}
        <section className={cn(step !== 1 && "hidden")}>
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-ink-900">{typeInfo ? tr(typeInfo.label) : tr("Detalhes")}</h2>
              <p className="text-sm text-ink-500">{tr("Tudo opcional, mas quanto mais nos disser, mais rápida e certa será a cotação.")}</p>
            </div>
            <button type="button" onClick={() => goTo(0)} className="shrink-0 text-sm font-semibold text-brand-600 hover:underline">
              {tr("Mudar serviço")}
            </button>
          </div>

          {fields.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={`${type}-${field.name}`}>
                  <Label htmlFor={`d_${field.name}`}>{tr(field.label)}</Label>
                  {field.kind === "select" ? (
                    <Select id={`d_${field.name}`} name={`d_${field.name}`} defaultValue={v(`d_${field.name}`)}>
                      <option value="">{tr("Escolher…")}</option>
                      {field.options?.map((o) => (
                        <option key={o} value={o}>
                          {tr(o)}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input
                      id={`d_${field.name}`}
                      name={`d_${field.name}`}
                      type={field.kind}
                      min={field.kind === "number" ? 0 : undefined}
                      placeholder={tr(field.placeholder)}
                      defaultValue={v(`d_${field.name}`, chosen?.equipment && type === initialType && field.name === "equipamento" ? tr(chosen.name) : "")}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="mt-4">
            <Label htmlFor="description">{tr("Descreva o que precisa")}</Label>
            <Textarea
              id="description"
              name="description"
              rows={4}
              defaultValue={v("description", chosen && !chosen.equipment ? `${tr("Serviço pretendido")}: ${tr(chosen.name)}. ` : "")}
              placeholder={tr("A peça, a avaria, o trabalho a fazer, prazos…")}
            />
            <FieldError messages={errors.description} />
          </div>

          {photosEnabled && (
            <div className="mt-4">
              <Label>{tr("Fotos (até ")}{MAX_QUOTE_IMAGES})</Label>
              <p className="mb-2 text-xs text-ink-500">{tr("Da peça, da placa de identificação da máquina ou da avaria.")}</p>
              <div className="flex flex-wrap gap-3">
                {photos.map((p) => (
                  <div key={p.id} className="relative h-24 w-24 overflow-hidden rounded-lg border border-ink-200 bg-ink-50">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file */}
                    <img src={p.preview} alt={p.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(p.id)}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-ink-900/70 text-white hover:bg-ink-900"
                      aria-label={`${tr("Remover")} ${p.name}`}
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
                {photos.length < MAX_QUOTE_IMAGES && (
                  <label
                    className={cn(
                      "flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-ink-200 text-sm text-ink-500 hover:border-brand-400 hover:text-brand-600",
                      photos.length === 0 ? "h-24 w-full" : "h-24 w-24 flex-col text-xs",
                    )}
                  >
                    {preparing ? <Loader2 size={20} className="animate-spin" /> : <Camera size={20} />}
                    {preparing ? tr("A preparar…") : photos.length === 0 ? tr("Adicionar fotos ou tirar com a câmara") : tr("Adicionar")}
                    <input
                      type="file"
                      name="photoPicker"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        void addPhotos(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
              <FieldError messages={errors.images} />
            </div>
          )}
        </section>

        {/* Step 3: contacts and address */}
        <section className={cn(step !== 2 && "hidden")}>
          <h2 className="text-xl font-bold text-ink-900">{tr("Os seus dados")}</h2>
          <p className="mb-5 text-sm text-ink-500">
            {signedIn
              ? tr("Preenchemos com os dados da sua conta. Pode alterar o que quiser para este pedido.")
              : tr("Para lhe enviarmos a cotação e falarmos consigo se for preciso.")}
          </p>

          <div className="mb-5 grid grid-cols-2 gap-3 sm:max-w-sm">
            {[
              { company: false, label: "Particular", Icon: User },
              { company: true, label: "Empresa", Icon: Building2 },
            ].map(({ company, label, Icon }) => (
              <button
                key={label}
                type="button"
                onClick={() => setIsCompany(company)}
                aria-pressed={isCompany === company}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold",
                  isCompany === company ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 text-ink-600 hover:border-brand-300",
                )}
              >
                <Icon size={16} />
                {tr(label)}
              </button>
            ))}
          </div>

          <h3 className="mb-3 text-sm font-bold text-ink-700">{tr("Contactos")}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">{isCompany ? tr("Pessoa de contacto *") : tr("Nome *")}</Label>
              <Input id="name" name="name" autoComplete="name" defaultValue={v("name", defaults.name)} />
              <FieldError messages={errors.name} />
            </div>
            <div>
              <Label htmlFor="phone">{tr("Telefone / WhatsApp *")}</Label>
              <Input id="phone" name="phone" type="tel" autoComplete="tel" placeholder="+258 84 000 0000" defaultValue={v("phone", defaults.phone)} />
              <FieldError messages={errors.phone} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="email">{tr("Email *")}</Label>
              <Input id="email" name="email" type="email" autoComplete="email" defaultValue={v("email", defaults.email)} />
              <FieldError messages={errors.email} />
            </div>
            {isCompany && (
              <>
                <div>
                  <Label htmlFor="company">{tr("Nome da empresa *")}</Label>
                  <Input id="company" name="company" autoComplete="organization" defaultValue={v("company", defaults.company)} />
                  <FieldError messages={errors.company} />
                </div>
                <div>
                  <Label htmlFor="taxId">{tr("NUIT")}</Label>
                  <Input id="taxId" name="taxId" inputMode="numeric" maxLength={9} placeholder={tr("9 dígitos")} defaultValue={v("taxId", defaults.taxId)} />
                  <FieldError messages={errors.taxId} />
                </div>
              </>
            )}
          </div>

          <h3 className="mt-6 mb-3 text-sm font-bold text-ink-700">{tr("Endereço")}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="province">{tr("Província *")}</Label>
              <Select id="province" name="province" defaultValue={v("province", defaults.province)}>
                <option value="">{tr("Escolher…")}</option>
                {provinces.map((p) => (
                  <option key={p.value} value={p.value}>
                    {tr(p.label)}
                  </option>
                ))}
              </Select>
              <FieldError messages={errors.province} />
            </div>
            <div>
              <Label htmlFor="city">{tr("Cidade / distrito *")}</Label>
              <Input id="city" name="city" autoComplete="address-level2" placeholder={tr("Ex.: Beira")} defaultValue={v("city", defaults.city)} />
              <FieldError messages={errors.city} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address">{tr("Bairro, rua e referência")}</Label>
              <Input
                id="address"
                name="address"
                autoComplete="street-address"
                placeholder={tr("Ex.: Bairro da Manga, EN6, perto da bomba de combustível")}
                defaultValue={v("address", defaults.address)}
              />
              <FieldError messages={errors.address} />
            </div>
          </div>
        </section>

        {/* Step 4: review */}
        <section className={cn(step !== 3 && "hidden")}>
          <h2 className="text-xl font-bold text-ink-900">{tr("Confirme o seu pedido")}</h2>
          <p className="mb-5 text-sm text-ink-500">{tr("Veja se está tudo certo antes de enviar.")}</p>

          <div className="divide-y divide-ink-100 rounded-xl border border-ink-100 bg-white">
            <ReviewBlock title={tr("Serviço")} onEdit={() => goTo(0)}>
              {tr(typeInfo?.label)}
              {product && <span className="text-ink-500"> · {product.name}</span>}
            </ReviewBlock>
            <ReviewBlock title={tr("Detalhes")} onEdit={() => goTo(1)}>
              {answered.length === 0 && !review.description && photos.length === 0 ? (
                <span className="text-ink-400">{tr("Sem detalhes. Vamos contactá-lo para saber mais.")}</span>
              ) : (
                <div className="space-y-1">
                  {answered.map((f) => (
                    <p key={f.name}>
                      <span className="text-ink-500">{tr(f.label)}:</span> {tr(review[`d_${f.name}`])}
                    </p>
                  ))}
                  {review.description && <p className="whitespace-pre-line">{review.description}</p>}
                  {photos.length > 0 && (
                    <div className="flex gap-2 pt-1">
                      {photos.map((p) => (
                        // eslint-disable-next-line @next/next/no-img-element -- local preview of a picked file
                        <img key={p.id} src={p.preview} alt="" className="h-12 w-12 rounded-md object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </ReviewBlock>
            <ReviewBlock title={tr("Os seus dados")} onEdit={() => goTo(2)}>
              <p>
                {review.name}
                {isCompany && review.company && (
                  <span className="text-ink-500">
                    {" "}
                    · {review.company}
                    {review.taxId && ` (NUIT ${review.taxId})`}
                  </span>
                )}
              </p>
              <p className="text-ink-500">
                {review.email} · {review.phone}
              </p>
              <p className="text-ink-500">{[review.address, review.city, provinceLabel].filter(Boolean).join(", ")}</p>
            </ReviewBlock>
          </div>

          <p className="mt-4 flex gap-2 rounded-lg bg-ink-50 px-4 py-3 text-sm text-ink-600">
            <Check size={18} className="mt-0.5 shrink-0 text-brand-600" />
            {signedIn
              ? tr("O pedido fica na sua área de cliente e recebe cada resposta também por email.")
              : tr("Depois de enviar, recebe um código de 6 dígitos no email. Ao confirmá-lo, fica com a sua área de cliente, onde vê a cotação e fala connosco. Não precisa de criar conta antes.")}
          </p>
        </section>

        {/* Navigation */}
        {step > 0 && (
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-ink-100 pt-6">
            <Button type="button" variant="ghost" onClick={() => goTo(step - 1)} disabled={isPending}>
              <ArrowLeft size={16} />
              {tr("Voltar")}
            </Button>
            <Button type="submit" size="lg" disabled={isPending || preparing}>
              {step < 3 ? (
                <>
                  {tr("Continuar")}
                  <ArrowRight size={16} />
                </>
              ) : isPending ? (
                <>
                  <Loader2 size={16} className="animate-spin" />{tr("A enviar…")}
                </>
              ) : (
                tr("Enviar pedido")
              )}
            </Button>
          </div>
        )}
      </form>

      {!signedIn && step < 3 && (
        <p className="mt-6 text-xs text-ink-400">
          {tr("Já tem conta?")}{" "}
          <Link href="/entrar?redirect=/cotacao" className="font-semibold text-brand-600 hover:underline">
            {tr("Entre primeiro")}
          </Link>{" "}
          {tr("e os seus dados ficam preenchidos.")}
        </p>
      )}
    </div>
  );
}

function ReviewBlock({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  const tr = useT();
  return (
    <div className="flex gap-4 p-4 text-sm">
      <p className="w-28 shrink-0 font-semibold text-ink-900">{tr(title)}</p>
      <div className="min-w-0 flex-1 text-ink-800">{children}</div>
      <button type="button" onClick={onEdit} className="flex shrink-0 items-start gap-1 text-xs font-semibold text-brand-600 hover:underline">
        <Pencil size={12} className="mt-0.5" />
        {tr("Editar")}
      </button>
    </div>
  );
}
