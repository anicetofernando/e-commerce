// Makes the pictures and the PDF of the panel's guide. See guia/LEIA-ME.md.
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const [token, only] = process.argv.slice(2); // only: "imagens", "pdf" or names of pictures, "hero,galeria"
if (!token) throw new Error("Falta o valor do cookie albimaq_session.");
const SITE = "http://127.0.0.1:3000";
const EDGE = process.env.EDGE ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
/** Picture -> screen, and what to click before it is taken. */
const SHOTS = {
  painel: ["/admin"],
  produto: ["/admin/produtos/novo"],
  categorias: ["/admin/categorias"],
  marcas: ["/admin/marcas", "tbody tr:first-child button[aria-expanded]"],
  precos: ["/admin/precos"],
  cotacoes: ["/admin/cotacoes"],
  conversas: ["/admin/conversas"],
  hero: ["/admin/hero"],
  "pagina-inicial": ["/admin/pagina-inicial"],
  paginas: ["/admin/paginas"],
  servicos: ["/admin/servicos"],
  galeria: ["/admin/galeria"],
  definicoes: ["/admin/definicoes"],
};

const profile = mkdtempSync(path.join(tmpdir(), "guia-"));
const edge = spawn(EDGE, ["--headless=new", "--remote-debugging-port=9333", `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run", "about:blank"], { stdio: "ignore" });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 40 && !target; i++) {
  await wait(250);
  target = await fetch("http://127.0.0.1:9333/json").then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => undefined);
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
const run = (expression) => cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }).then((r) => r.result.value);
async function open(page) {
  await cdp("Page.navigate", { url: SITE + page });
  for (let i = 0; i < 80; i++) {
    await wait(250);
    if (await run(`document.readyState === "complete" && location.pathname === ${JSON.stringify(page)}`).catch(() => false)) break;
    if (i === 79) throw new Error(`${page} não abriu (sessão de administrador?)`);
  }
  // A picture that never arrives must not stop the rest.
  await run("Promise.race([new Promise((r) => setTimeout(r, 8000)), Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => 0); }))]).then(() => 1)");
  await wait(700);
}

try {
  await cdp("Network.enable");
  await cdp("Network.setCookie", { name: "albimaq_session", value: token, url: SITE });
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 760, deviceScaleFactor: 1, mobile: false });
  mkdirSync("public/guia", { recursive: true });
  const names = !only || only === "imagens" ? Object.keys(SHOTS) : only === "pdf" ? [] : only.split(",");
  if (names.length > 0) {
    for (const name of names) {
      const [page, click] = SHOTS[name];
      await open(page);
      if (click) {
        await run(`document.querySelector(${JSON.stringify(click)})?.click()`);
        await wait(500);
      }
      const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 82 });
      writeFileSync(`public/guia/${name}.jpg`, Buffer.from(data, "base64"));
      console.log(name);
    }
  }
  if (!only || only === "pdf") {
    await open("/imprimir/guia");
    const { data } = await cdp("Page.printToPDF", {
      paperWidth: 8.27, paperHeight: 11.69, marginTop: 0.6, marginBottom: 0.7, marginLeft: 0.6, marginRight: 0.6, printBackground: true,
      displayHeaderFooter: true, headerTemplate: "<span></span>",
      footerTemplate: '<div style="width:100%;font:9px sans-serif;color:#666;padding:0 15mm;display:flex;justify-content:space-between"><span>Albimaq · Guia do Painel</span><span class="pageNumber"></span></div>',
    });
    writeFileSync("guia/guia-do-painel.pdf", Buffer.from(data, "base64"));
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
