"use client";

import { useEffect, useState, useSyncExternalStore, useTransition, type CSSProperties } from "react";
import { ArrowDown, ArrowUp, FileDown, Plus, Trash2 } from "lucide-react";
import { savePricingTable, type PricingSaveResult } from "@/actions/admin-pricing";
import { FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { EQUIPMENT_TABLES, IMG_H, IMG_W, LABOR_TABLES, type BoxRect, type RGB } from "@/lib/pricing-data";
import {
  LB_BLOCKS,
  PAGE_MARK,
  PRICING_LIMITS,
  TEXT_PX,
  equipmentArt,
  eqCell,
  fitText,
  laborArt,
  laborCells,
  mznText,
  paginateEquipment,
  paginateLabor,
  rowFigures,
  tidyPrice,
  withUnit,
  type Art,
  type EqGroup,
  type EqRow,
  type LbBlock,
  type PricingDoc,
} from "@/lib/pricing-doc";

type Picked = { table: string; block: number | LbBlock; row: number } | null;

const css = ([r, g, b]: RGB) => `rgb(${r} ${g} ${b})`;
const place = (r: BoxRect): CSSProperties => ({
  left: `${(r.left / IMG_W) * 100}%`,
  top: `${(r.top / IMG_H) * 100}%`,
  width: `${(r.width / IMG_W) * 100}%`,
  height: `${(r.height / IMG_H) * 100}%`,
});
const fontSize = (px: number) => `${(px / IMG_W) * 100}cqw`;

let canvas: CanvasRenderingContext2D | null = null;
function measure(text: string, size: number) {
  canvas ??= document.createElement("canvas").getContext("2d");
  if (!canvas) return 0;
  canvas.font = `${size}px Arial, Helvetica, sans-serif`;
  return canvas.measureText(text).width;
}

/** A sheet: the company's artwork, the lines of its table and the fields over them. */
function Sheet({ image, title, art, mark, children }: { image: string; title: string; art: Art; mark: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-lg shadow-md">
      <div className="pricing-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={title} width={IMG_W} height={IMG_H} className="block h-auto w-full select-none" />
        <div className="absolute inset-0">
          {art.fills.map((f, i) => (
            <div key={i} className="absolute" style={{ ...place(f), background: css(f.color) }} />
          ))}
          {children}
          {art.lines.map((l, i) => (
            <div
              key={i}
              className="pointer-events-none absolute"
              style={{
                left: `${(l.x0 / IMG_W) * 100}%`,
                top: `${(l.y0 / IMG_H) * 100}%`,
                width: l.x0 === l.x1 ? "1px" : `${((l.x1 - l.x0) / IMG_W) * 100}%`,
                height: l.y0 === l.y1 ? "1px" : `${((l.y1 - l.y0) / IMG_H) * 100}%`,
                background: css(l.color),
              }}
            />
          ))}
          {mark && (
            <p className="pricing-cell justify-end" style={{ ...place(PAGE_MARK), fontSize: fontSize(30) }}>
              {mark}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/** Editable text drawn at the size it has on the PDF. */
function Cell({
  value,
  box,
  align = "center",
  label,
  unit = "",
  twoLines = false,
  picked = false,
  fits,
  onPick,
  onChange,
  price = false,
}: {
  value: string;
  box: BoxRect;
  align?: "left" | "center" | "right";
  label: string;
  unit?: string;
  twoLines?: boolean;
  picked?: boolean;
  /** False on the server, where text cannot be measured. */
  fits: boolean;
  onPick: () => void;
  onChange: (value: string) => void;
  price?: boolean;
}) {
  const [typing, setTyping] = useState(false);
  const shown = typing || !unit ? value : withUnit(value, unit);
  const fit = fits ? fitText(shown, box, measure, twoLines) : { lines: [shown], size: TEXT_PX };
  const common = {
    "aria-label": label,
    title: label,
    value: shown,
    maxLength: PRICING_LIMITS.text,
    onFocus: () => {
      setTyping(true);
      onPick();
    },
    onBlur: () => {
      setTyping(false);
      if (price && tidyPrice(value) !== value) onChange(tidyPrice(value));
    },
    className: `pricing-input ${picked ? "is-picked" : ""}`,
  };
  const style: CSSProperties = { ...place(box), fontSize: fontSize(fit.size), textAlign: align };

  if (twoLines) {
    const free = Math.max(0, (box.height - fit.lines.length * fit.size * 1.1) / 2);
    return (
      <textarea
        {...common}
        rows={fit.lines.length}
        style={{ ...style, paddingTop: fontSize(free) }}
        onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
        onChange={(e) => onChange(e.target.value.replace(/\n/g, " "))}
      />
    );
  }
  return <input {...common} type="text" inputMode={price ? "decimal" : undefined} style={style} onChange={(e) => onChange(e.target.value)} />;
}

const newRow = (like?: EqRow): EqRow => ({ equip: "", service: "", sem: "", diesel: like?.diesel ?? true, semBase: "", com: "", total: "" });
const swap = <T,>(items: T[], a: number, b: number) => items.map((x, i) => (i === a ? items[b] : i === b ? items[a] : x));

/** Takes a row out; when others shared its service cell, the next one takes the service. */
function withoutRow(rows: EqRow[], r: number) {
  const next = rows[r + 1];
  return rows
    .map((row, i) => (i === r + 1 && next.service === null && rows[r].service !== null ? { ...row, service: rows[r].service } : row))
    .filter((_, i) => i !== r);
}
/** Rows that change place stop sharing a service cell. */
const ownService = (rows: EqRow[], r: number) => {
  let head = r;
  while (head > 0 && rows[head].service === null) head--;
  return rows[head].service ?? "";
};
const unshared = (rows: EqRow[]) => rows.map((row, i) => ({ ...row, service: ownService(rows, i) }));

export function PricingTableEditor({ initial }: { initial: PricingDoc }) {
  const [doc, setDoc] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [picked, setPicked] = useState<Picked>(null);
  const [result, setResult] = useState<PricingSaveResult>();
  const [saving, startSaving] = useTransition();
  const fits = useSyncExternalStore(() => () => {}, () => true, () => false);
  const changed = doc !== saved;

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  function edit(next: PricingDoc) {
    setDoc(next);
    setResult(undefined);
  }
  const setGroups = (table: string, groups: EqGroup[]) => edit({ ...doc, eq: { ...doc.eq, [table]: groups.filter((g) => g.rows.length > 0) } });
  const setRows = (table: string, g: number, rows: EqRow[]) => setGroups(table, doc.eq[table].map((x, i) => (i === g ? { ...x, rows } : x)));
  const editRow = (table: string, g: number, r: number, change: Partial<EqRow>) =>
    setRows(table, g, doc.eq[table][g].rows.map((x, i) => (i === r ? { ...x, ...change } : x)));
  const setBlock = (table: string, name: LbBlock, rows: PricingDoc["lb"][string][LbBlock]) =>
    edit({ ...doc, lb: { ...doc.lb, [table]: { ...doc.lb[table], [name]: rows } } });

  async function save() {
    const sent = doc;
    const res = await savePricingTable(sent).catch(() => ({ error: "Não foi possível guardar. Verifique a internet e tente de novo." }));
    setResult(res);
    if (!("error" in res) || !res.error) setSaved(sent);
    return res;
  }

  // The PDF is made from what is saved, so changes on screen are saved first.
  function openPdf() {
    if (!changed) return void window.open("/admin/precos/pdf", "_blank");
    const tab = window.open("", "_blank");
    startSaving(async () => {
      const res = await save();
      if ("error" in res && res.error) tab?.close();
      else if (tab) tab.location.href = "/admin/precos/pdf";
      else window.location.href = "/admin/precos/pdf";
    });
  }

  // ---- actions on the chosen row

  const groupIndex = picked && typeof picked.block === "number" ? picked.block : -1;
  const eqGroups = picked && groupIndex >= 0 ? doc.eq[picked.table] : null;
  const eqRow = picked && eqGroups ? eqGroups[groupIndex]?.rows[picked.row] : undefined;
  const lbRows = picked && typeof picked.block === "string" ? doc.lb[picked.table][picked.block] : null;
  const lbRow = picked && lbRows ? lbRows[picked.row] : undefined;

  function addBelow() {
    if (!picked) return;
    if (eqRow) {
      const rows = eqGroups![groupIndex].rows;
      // A row added in the middle of a shared service cell splits it.
      const after = rows.slice(picked.row + 1).map((x, i) => (i === 0 && x.service === null ? { ...x, service: ownService(rows, picked.row + 1) } : x));
      setRows(picked.table, groupIndex, [...rows.slice(0, picked.row + 1), newRow(eqRow), ...after]);
    } else if (lbRow) {
      setBlock(picked.table, picked.block as LbBlock, [...lbRows!.slice(0, picked.row + 1), { label: "", value: "" }, ...lbRows!.slice(picked.row + 1)]);
    }
    setPicked({ ...picked, row: picked.row + 1 });
  }

  function remove() {
    if (!picked) return;
    if (eqRow) setRows(picked.table, groupIndex, withoutRow(eqGroups![groupIndex].rows, picked.row));
    else if (lbRow) setBlock(picked.table, picked.block as LbBlock, lbRows!.filter((_, i) => i !== picked.row));
    setPicked(null);
  }

  function move(step: -1 | 1) {
    if (!picked) return;
    const to = picked.row + step;
    if (lbRow) {
      if (to < 0 || to >= lbRows!.length) return;
      setBlock(picked.table, picked.block as LbBlock, swap(lbRows!, picked.row, to));
      return setPicked({ ...picked, row: to });
    }
    if (!eqRow) return;
    const rows = unshared(eqGroups![groupIndex].rows);
    if (to >= 0 && to < rows.length) {
      setRows(picked.table, groupIndex, swap(rows, picked.row, to));
      return setPicked({ ...picked, row: to });
    }
    // Past the edge of its group, the row joins the next one (and its unit and hours).
    const other = eqGroups![groupIndex + step];
    if (!other) return;
    // Its printed total belonged to the hours of the group it leaves.
    const moved: EqRow = { ...rows[picked.row], total: other.hoursBase === eqGroups![groupIndex].hoursBase ? rows[picked.row].total : "" };
    const groups = eqGroups!.map((g, i) => {
      if (i === groupIndex) return { ...g, rows: rows.filter((_, k) => k !== picked.row) };
      if (i === groupIndex + step) return { ...g, rows: step === 1 ? [moved, ...g.rows] : [...g.rows, moved] };
      return g;
    });
    const emptied = rows.length === 1;
    setGroups(picked.table, groups);
    setPicked({ table: picked.table, block: groupIndex + (step === 1 && emptied ? 0 : step), row: step === 1 ? 0 : other.rows.length });
  }

  const is = (table: string, block: number | LbBlock, row: number) => picked?.table === table && picked.block === block && picked.row === row;
  const tool = "inline-flex h-9 items-center gap-1.5 rounded-md border border-ink-200 bg-white px-3 text-sm font-medium text-ink-700 hover:border-ink-300 hover:bg-ink-50";

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-4 mb-6 space-y-3 border-b border-ink-100 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-semibold text-ink-600">
            % Diesel
            <input
              value={doc.diesel}
              onChange={(e) => edit({ ...doc, diesel: e.target.value })}
              inputMode="decimal"
              maxLength={6}
              className="mt-1 block h-9 w-20 rounded-md border border-ink-200 px-2.5 text-sm font-normal text-ink-900 outline-none focus:border-brand-500"
            />
          </label>
          <label className="text-xs font-semibold text-ink-600">
            Câmbio (USD para MZN)
            <input
              value={doc.fx}
              onChange={(e) => edit({ ...doc, fx: e.target.value })}
              onBlur={() => doc.fx && tidyPrice(doc.fx) !== doc.fx && edit({ ...doc, fx: tidyPrice(doc.fx) })}
              placeholder="ex.: 64,50"
              inputMode="decimal"
              maxLength={12}
              className="mt-1 block h-9 w-36 rounded-md border border-ink-200 px-2.5 text-sm font-normal text-ink-900 outline-none focus:border-brand-500"
            />
          </label>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {changed && !saving && <span className="text-sm text-brand-700">Alterações por guardar</span>}
            <button type="button" onClick={openPdf} disabled={saving} className={tool}>
              <FileDown size={16} /> Descarregar PDF
            </button>
            <Button type="button" size="sm" disabled={saving || !changed} onClick={() => startSaving(async () => void (await save()))}>
              {saving ? "A guardar..." : "Guardar Alterações"}
            </Button>
          </div>
        </div>
        <div className="flex min-h-9 flex-wrap items-center gap-2">
          {eqRow || lbRow ? (
            <>
              <span className="max-w-60 truncate text-sm text-ink-500">
                Linha: <strong className="font-semibold text-ink-900">{(eqRow?.equip ?? lbRow?.label) || "nova"}</strong>
              </span>
              <button type="button" onClick={addBelow} className={tool}>
                <Plus size={16} /> Acrescentar por baixo
              </button>
              <button type="button" onClick={() => move(-1)} className={tool} aria-label="Subir a linha" title="Subir a linha">
                <ArrowUp size={16} />
              </button>
              <button type="button" onClick={() => move(1)} className={tool} aria-label="Descer a linha" title="Descer a linha">
                <ArrowDown size={16} />
              </button>
              <button type="button" onClick={remove} className={`${tool} hover:border-red-200 hover:bg-red-50 hover:text-red-600`}>
                <Trash2 size={16} /> Apagar linha
              </button>
              {eqRow && (
                <label className="flex h-9 items-center gap-2 px-1 text-sm text-ink-700">
                  <input
                    type="checkbox"
                    checked={eqRow.diesel}
                    onChange={(e) => editRow(picked!.table, groupIndex, picked!.row, { diesel: e.target.checked, com: "" })}
                    className="h-4 w-4 accent-brand-600"
                  />
                  Tem preço com diesel
                </label>
              )}
            </>
          ) : (
            <p className="text-sm text-ink-500">Clique numa linha para a mudar, acrescentar outra por baixo, mudar de lugar ou apagar.</p>
          )}
        </div>
        {(result?.message || result?.error) && <FormAlert message={result.message ?? result.error} tone={result.error ? "error" : "success"} />}
      </div>

      <div className="space-y-10">
        {EQUIPMENT_TABLES.map(({ prefix, title, bgImage }) => {
          const groups = doc.eq[prefix];
          const pages = paginateEquipment(groups);
          return (
            <section key={prefix} id={prefix} className="space-y-3">
              <h2 className="text-lg font-bold text-ink-900">
                {title} {pages.length > 1 && <span className="text-sm font-normal text-ink-500">({pages.length} páginas)</span>}
              </h2>
              {pages.map((page, p) => (
                <Sheet key={p} image={bgImage} title={title} art={equipmentArt(page)} mark={pages.length > 1 ? `${p + 1} / ${pages.length}` : ""}>
                  {page.groups.map(({ g, start, span }) => {
                    const change = (x: Partial<EqGroup>) => setGroups(prefix, groups.map((group, i) => (i === g ? { ...group, ...x } : group)));
                    const pick = () => setPicked({ table: prefix, block: g, row: page.rows[start].r });
                    return [
                      <Cell key={`u${g}`} label="Unidade" fits={fits} value={groups[g].un} box={eqCell(start, span, 2)} onPick={pick} onChange={(un) => change({ un })} />,
                      <Cell key={`h${g}`} label="Mínimo por dia" fits={fits} value={groups[g].hours} box={eqCell(start, span, 3)} onPick={pick} onChange={(hours) => change({ hours })} />,
                    ];
                  })}
                  {page.services.map(({ g, r, start, span }) => (
                    <Cell
                      key={`s${g}-${r}`}
                      label="Serviço"
                      twoLines
                      fits={fits}
                      value={groups[g].rows[r].service ?? ""}
                      box={eqCell(start, span, 1)}
                      picked={is(prefix, g, r)}
                      onPick={() => setPicked({ table: prefix, block: g, row: r })}
                      onChange={(service) => editRow(prefix, g, r, { service })}
                    />
                  ))}
                  {page.rows.map(({ g, r, slot }) => {
                    const row = groups[g].rows[r];
                    const { com, total, totalNum } = rowFigures(row, groups[g], doc.diesel);
                    const mzn = mznText(totalNum, doc.fx);
                    const pick = () => setPicked({ table: prefix, block: g, row: r });
                    const same = { fits, picked: is(prefix, g, r), onPick: pick };
                    return [
                      <Cell key={`e${g}-${r}`} {...same} label="Equipamento" align="left" twoLines value={row.equip} box={eqCell(slot, 1, 0)} onChange={(equip) => editRow(prefix, g, r, { equip })} />,
                      <Cell key={`p${g}-${r}`} {...same} label="Preço sem diesel" price unit="USD" value={row.sem} box={eqCell(slot, 1, 4)} onChange={(sem) => editRow(prefix, g, r, { sem })} />,
                      <p key={`c${g}-${r}`} onClick={pick} className="pricing-cell justify-center" style={{ ...place(eqCell(slot, 1, 5)), fontSize: fontSize(TEXT_PX) }}>
                        {withUnit(com, "USD")}
                      </p>,
                      <p key={`t${g}-${r}`} onClick={pick} className="pricing-cell flex-col justify-center" style={{ ...place(eqCell(slot, 1, 6)), fontSize: fontSize(mzn ? 30 : TEXT_PX) }}>
                        {withUnit(total, "USD")}
                        {mzn && <span style={{ fontSize: fontSize(24), color: "#7a4a1f" }}>≈ {mzn}</span>}
                      </p>,
                    ];
                  })}
                </Sheet>
              ))}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={tool}
                  onClick={() => {
                    const g = groups.length - 1;
                    if (g < 0) return setGroups(prefix, [{ un: prefix.startsWith("en") ? "Hour" : "Hora", hours: "8", hoursBase: "8", rows: [newRow()] }]);
                    setRows(prefix, g, [...groups[g].rows, newRow()]);
                    setPicked({ table: prefix, block: g, row: groups[g].rows.length });
                  }}
                >
                  <Plus size={16} /> Acrescentar linha
                </button>
                <button
                  type="button"
                  className={tool}
                  onClick={() => {
                    setGroups(prefix, [...groups, { un: prefix.startsWith("en") ? "Hour" : "Hora", hours: "8", hoursBase: "8", rows: [newRow()] }]);
                    setPicked({ table: prefix, block: groups.length, row: 0 });
                  }}
                >
                  <Plus size={16} /> Linha com outra unidade ou horas
                </button>
              </div>
            </section>
          );
        })}

        {LABOR_TABLES.map(({ prefix, title, bgImage, blockTitles, unit }) => {
          const table = doc.lb[prefix];
          const pages = paginateLabor(table);
          return (
            <section key={prefix} id={prefix} className="space-y-3">
              <h2 className="text-lg font-bold text-ink-900">
                {title} {pages.length > 1 && <span className="text-sm font-normal text-ink-500">({pages.length} páginas)</span>}
              </h2>
              {pages.map((page, p) => (
                <Sheet key={p} image={bgImage} title={title} art={laborArt(page)} mark={pages.length > 1 ? `${p + 1} / ${pages.length}` : ""}>
                  {laborCells(page).map(({ name, index, label, value }) => {
                    const change = (x: Partial<{ label: string; value: string }>) => setBlock(prefix, name, table[name].map((row, i) => (i === index ? { ...row, ...x } : row)));
                    const same = { fits, picked: is(prefix, name, index), onPick: () => setPicked({ table: prefix, block: name, row: index }) };
                    return [
                      <Cell key={`l${name}${index}`} {...same} label="Serviço" align="left" twoLines value={table[name][index].label} box={label} onChange={(v) => change({ label: v })} />,
                      <Cell key={`v${name}${index}`} {...same} label="Preço" align="right" price unit={unit} value={table[name][index].value} box={value} onChange={(v) => change({ value: v })} />,
                    ];
                  })}
                </Sheet>
              ))}
              <div className="flex flex-wrap gap-2">
                {LB_BLOCKS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className={tool}
                    onClick={() => {
                      setBlock(prefix, name, [...table[name], { label: "", value: "" }]);
                      setPicked({ table: prefix, block: name, row: table[name].length });
                    }}
                  >
                    <Plus size={16} /> {blockTitles[name]}
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
