// Makes the pictures and the PDF of the panel's guide. See guia/LEIA-ME.md.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { firstSteps, guideChapters, guideImage } from "../src/lib/admin-guide.ts";
import { SHOTS } from "./guide-shots.mjs";

const [token, only] = process.argv.slice(2); // only: "imagens", "pdf" names of pictures, "hero-criar-1,fotos-uma-1", or a part, "1/3"
if (!token) throw new Error("Falta o valor do cookie albimaq_session.");
const SITE = "http://127.0.0.1:3000";
const EDGE = process.env.EDGE ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = process.env.EDGE_PORT ?? 9333; // another number lets two runs share the work

/** Every picture has as many numbers as its steps in the guide. */
const steps = new Map(guideChapters.flatMap((c) => c.tasks.flatMap((t) => t.screens.map((s, i) => [guideImage(c.id, t.id, i), { first: firstSteps(t)[i], count: s.length }]))));
for (const [name, { count }] of steps) {
  if (SHOTS[name]?.mark.length !== count) throw new Error(`${name}: ${count} passos no guia, ${SHOTS[name]?.mark.length ?? 0} marcas em guide-shots.mjs`);
}

const profile = mkdtempSync(path.join(tmpdir(), "guia-"));
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run", "--lang=pt-PT", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 40 && !target; i++) {
  await wait(250);
  target = await fetch(`http://127.0.0.1:${PORT}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => undefined);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  pending.get(m.id)?.(m);
  pending.delete(m.id);
});
const cdp = (method, params = {}) =>
  new Promise((resolve, reject) => {
    pending.set(++id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)));
    ws.send(JSON.stringify({ id, method, params }));
  });
const run = (expression) => cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }).then((r) => {
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
    return r.result.value;
  });
async function open(page) {
  await run("window.__old = true").catch(() => 0);
  await cdp("Page.navigate", { url: SITE + page });
  for (let i = 0; i < 150; i++) {
    await wait(100);
    if (await run(`!window.__old && document.readyState !== "loading" && location.pathname === ${JSON.stringify(page.split("?")[0])}`).catch(() => false)) break;
    if (i === 149) throw new Error(`${page} não abriu (sessão de administrador?)`);
  }
  // A picture that never arrives must not stop the rest.
  await run("Promise.race([new Promise((r) => setTimeout(r, 3000)), Promise.all([...document.images].filter((i) => i.getBoundingClientRect().top < 1600).map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); }))]).then(() => 1)");
  await wait(500);
}

/** Runs in the page: finds the targets and draws the numbers. */
function inPage() {
  const shown = (e) => e.getClientRects().length > 0;
  const says = (e) => e.textContent.trim().replace(/\s+/g, " ");
  const all = (sel) => [...document.querySelectorAll(sel)].filter(shown);
  const field = (e) => (e?.matches("label") && !e.querySelector("input[type=file]") ? (e.control ?? e.querySelector("input,select,textarea") ?? e.parentElement.querySelector("input:not([type=hidden]),select,textarea")) : e);
  const find = (target) => {
    const [, what, n = "1"] = target.match(/^(.*?)(?:#(\d+))?$/s);
    const [, kind, value] = what.match(/^(menu|btn|name|label|title|h2|card|lastrow):(.*)$/s) ?? [null, "css", what];
    const q = JSON.stringify(value);
    const byText = (sel) => { const l = all(sel); const exact = l.filter((e) => says(e) === value); return exact.length ? exact : l.filter((e) => says(e).startsWith(value)); };
    const list = {
      menu: () => byText("aside nav a").slice(0, 1).concat(all("aside nav a").filter((e) => says(e).startsWith(value))),
      btn: () => byText("main button, main a, header button, header a"),
      name: () => all(`main [name=${q}]`),
      label: () => byText("main label").map(field),
      title: () => all(`main [title=${q}], main [aria-label=${q}]`),
      h2: () => byText("main h2"),
      card: () => byText("main h2").map((e) => e.parentElement),
      lastrow: () => [find(value).previousElementSibling],
      css: () => all(value),
    }[kind]();
    const e = list[n - 1];
    if (!e) throw new Error("não encontrei " + target);
    return e;
  };
  const act = async (action, target, value) => {
    if (action === "hide") return document.querySelectorAll(target).forEach((e) => (e.style.display = "none"));
    const e = find(target);
    // Before React takes over the page, a click or a text would be lost.
    for (let i = 0; i < 60 && !Object.keys(e).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 50));
    if (action === "click") { e.focus(); return e.click(); }
    if (action === "go") return e.getAttribute("href");
    const text = action === "choose" ? [...e.options].find((o) => o.text.includes(value)).value : value;
    const proto = { INPUT: HTMLInputElement, SELECT: HTMLSelectElement, TEXTAREA: HTMLTextAreaElement }[e.tagName].prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(e, text);
    e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  };
  const scroller = () => document.querySelector("main")?.parentElement;
  /** Brings the marked places into view, the first one near the top. */
  const show = (marks, first) => {
    document.activeElement?.blur();
    // The counters of the menu look like the numbers of the steps.
    if (!marks.flat().some((m) => m.includes("rounded-full"))) document.querySelectorAll("aside nav a span.rounded-full").forEach((e) => (e.style.visibility = "hidden"));
    const list = marks.map((m) => find([m].flat()[0]));
    const nav = document.querySelector("aside nav");
    const item = list.includes(nav) ? null : list.find((e) => nav?.contains(e));
    if (nav && item) nav.scrollTop += item.getBoundingClientRect().top - nav.getBoundingClientRect().top - 90;
    const main = list.filter((e) => !e.closest("aside, header"));
    const box = scroller();
    if (box && (first || main.some((e) => Math.min(e.getBoundingClientRect().bottom, e.getBoundingClientRect().top + 200) > innerHeight - 30))) box.scrollTop += (first ? find(first) : main.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0]).getBoundingClientRect().top - 150;
  };
  const draw = (marks, from, keepMenu) => {
    const side = document.querySelector("aside");
    const left = side && shown(side) ? side.getBoundingClientRect().right : 0;
    const rects = marks.map((m, i) => {
      const [target, place = "auto", inner] = [m].flat();
      let e = find(target);
      if (inner) e = [...e.querySelectorAll(inner)].pop();
      if (e.type === "checkbox" && e.closest("label")) e = e.closest("label");
      const r = e.getBoundingClientRect();
      const mid = [r.left + r.width / 2, r.top + Math.min(r.height / 2, 20)];
      const top = document.elementFromPoint(...mid);
      if (r.top < 0 || r.top > innerHeight - 20 || !top || !(e.contains(top) || top.contains(e))) throw new Error(`${target} está fora da imagem ou tapado (${Math.round(r.top)})`);
      return { r, place, inMenu: !!side?.contains(e), n: from + i };
    });
    const menu = keepMenu === "menu" || rects.some((x) => x.inMenu);
    const x0 = menu ? 0 : left;
    const layer = document.createElement("div");
    layer.style.cssText = "position:fixed;inset:0;z-index:99999;pointer-events:none";
    let y0 = innerHeight, y1 = 0;
    for (const { r, place, inMenu, n } of rects) {
      const b = Math.min(r.bottom, innerHeight - 6);
      const pad = inMenu ? 0 : 4;
      const box = document.createElement("div");
      box.style.cssText = `position:absolute;left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${b - r.top + pad * 2}px;border:3px solid #e04a00;border-radius:9px;box-sizing:border-box;box-shadow:0 0 0 3px rgba(224,74,0,.18)`;
      const at = place !== "auto" ? place : inMenu ? "right" : "left";
      const tall = b - r.top > 70;
      let cx = at === "top" ? (r.width > 60 ? r.left + 6 : r.left + r.width / 2) : at === "right" ? r.right + (inMenu ? -16 : 21) : r.left - (r.width < 30 ? 22 : 13);
      const cy = at === "top" ? Math.max(18, r.top - (r.width > 60 ? 6 : 19)) : tall ? r.top + 14 : (r.top + b) / 2;
      cx = Math.max(x0 + 18, cx);
      const dot = document.createElement("div");
      dot.textContent = n;
      dot.style.cssText = `position:absolute;left:${cx - 15}px;top:${cy - 15}px;width:30px;height:30px;border-radius:50%;background:#e04a00;color:#fff;border:2px solid #fff;box-sizing:border-box;box-shadow:0 1px 5px rgba(16,24,38,.45);font:700 15px/26px system-ui,sans-serif;text-align:center`;
      layer.append(box);
      layer.append(dot);
      dot.style.zIndex = 1;
      y0 = Math.min(y0, r.top, cy - 18);
      y1 = Math.max(y1, b);
    }
    document.body.append(layer);
    // Only the part of the screen that matters, with a little of what is around it.
    y0 = Math.max(0, y0 - 70);
    y1 = Math.min(innerHeight, Math.max(y1 + 50, y0 + 340));
    if (menu && y0 < 130) y0 = 0;
    y0 = Math.max(0, Math.min(y0, y1 - 340));
    // With the title of the screen near, it is shown whole.
    const bar = document.querySelector("aside") ? document.querySelector("main").getBoundingClientRect().top : 0;
    if (!menu && bar > 0 && y0 < 260 && rects.every(({ r }) => r.top >= bar)) y0 = bar;
    return { x: x0, y: y0, width: innerWidth - x0, height: y1 - y0, scale: 1 };
  };
  window.__guide = { act, show, draw };
}

/** Width and height of a jpeg, from its header. */
function jpegSize(file) {
  for (let i = 2; i < file.length; i += 2 + file.readUInt16BE(i + 2)) {
    if (file[i + 1] >= 0xc0 && file[i + 1] <= 0xc2) return [file.readUInt16BE(i + 7), file.readUInt16BE(i + 5)];
  }
  throw new Error("jpeg sem tamanho");
}

/** The page needs the sizes, to keep the place of a picture while it loads. Pictures no longer in the guide go away. */
function writeSizes() {
  const sizes = {};
  for (const file of readdirSync("public/guia").sort()) {
    const name = path.parse(file).name;
    if (steps.has(name)) sizes[name] = jpegSize(readFileSync(`public/guia/${file}`));
    else rmSync(`public/guia/${file}`);
  }
  writeFileSync("src/lib/admin-guide-pictures.json", JSON.stringify(sizes, null, 1) + "\n");
}

async function picture(name) {
  const { page, guest, w = 1120, h = 640, before = [], mark, scroll, keep } = SHOTS[name];
  if (guest) await cdp("Network.deleteCookies", { name: "albimaq_session", url: SITE });
  else await cdp("Network.setCookie", { name: "albimaq_session", value: token, url: SITE });
  await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1.5, mobile: false });
  await open(page);
  const ready = () => run(`(${inPage})()`);
  await ready();
  for (const step of before) {
    const href = await run(`window.__guide.act(...${JSON.stringify(step)})`);
    if (step[0] === "go") {
      await open(href);
      await ready();
    } else if (step[0] === "click") await wait(350);
  }
  await run(`window.__guide.show(${JSON.stringify(mark)}, ${JSON.stringify(scroll ?? null)})`);
  await wait(250);
  const clip = await run(`window.__guide.draw(${JSON.stringify(mark)}, ${steps.get(name).first}, ${JSON.stringify(keep ?? "")})`);
  const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 52, clip });
  writeFileSync(`public/guia/${name}.jpg`, Buffer.from(data, "base64"));
}

try {
  await cdp("Network.enable");
  await cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  mkdirSync("public/guia", { recursive: true });
  const every = [...steps.keys()];
  const [part, parts] = /^\d+\/\d+$/.test(only ?? "") ? only.split("/").map(Number) : [];
  const names = parts ? every.filter((_, i) => i % parts === part - 1) : !only || only === "imagens" ? every : only === "pdf" ? [] : only.split(",");
  for (const name of names) {
    try {
      await picture(name);
    } catch (e) {
      console.error(`FALHOU ${name}: ${e.message.split("\n")[0]}`);
      process.exitCode = 1;
    }
  }
  writeSizes();
  console.log(`${names.length} imagens`);
  if (!only || only === "pdf") {
    await cdp("Network.setCookie", { name: "albimaq_session", value: token, url: SITE });
    await open("/imprimir/guia");
    const missing = await run("Promise.race([new Promise((r) => setTimeout(r, 60000)), Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); }))]).then(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src))");
    if (missing.length) throw new Error(`Imagens por carregar: ${missing.join(", ")}`);
    // Lighter pictures on paper: the server cannot send more than 4.5 MB.
    await run(`(async () => {
      for (const img of document.querySelectorAll('img[src^="/guia/"]')) {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth * 0.8;
        c.height = img.naturalHeight * 0.8;
        const ctx = c.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, c.width, c.height);
        img.src = c.toDataURL("image/jpeg", 0.5);
        await img.decode();
      }
    })()`);
    const { data } = await cdp("Page.printToPDF", {
      paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.6, marginBottom: 0.7, marginLeft: 0.6, marginRight: 0.6, printBackground: true,
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: '<div style="width:100%;font:9px sans-serif;color:#666;padding:0 15mm;display:flex;justify-content:space-between"><span>Albimaq · Guia do Painel</span><span class="pageNumber"></span></div>',
    });
    const pdf = Buffer.from(data, "base64");
    if (pdf.length > 4.2e6) throw new Error(`O PDF ficou com ${(pdf.length / 1e6).toFixed(1)} MB; o servidor não o consegue enviar.`);
    writeFileSync("guia/guia-do-painel.pdf", pdf);
    console.log("pdf");
  }
} finally {
  const closed = new Promise((r) => edge.once("exit", r));
  cdp("Browser.close").catch(() => {});
  await Promise.race([closed, wait(8000)]);
  edge.kill();
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 400 });
  } catch {
    console.warn(`Pode apagar a pasta temporária ${profile}`);
  }
  process.exit(process.exitCode ?? 0);
}
