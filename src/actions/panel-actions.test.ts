import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  siteSettings: { upsert: vi.fn() },
  product: { findUnique: vi.fn(async () => ({ id: "p1", name: "Filtro", sku: "F1", slug: "filtro" })) },
  order: { findUnique: vi.fn() },
  quoteRequest: { findUnique: vi.fn() },
  customerMessage: { count: vi.fn(), create: vi.fn() },
  user: { findUnique: vi.fn() },
  newsletterSubscriber: { findMany: vi.fn(), deleteMany: vi.fn() },
}));
const sendEmail = vi.hoisted(() => vi.fn(async () => ({ skipped: false })));
const requireAdmin = vi.hoisted(() => vi.fn(async () => ({ id: "adm", email: "admin@teste" })));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/auth", () => ({ requireAdmin, requireUser: async () => ({ id: "u1", name: "Ana", email: "ana@teste" }) }));
vi.mock("@/lib/data", () => ({ getSiteSettings: async () => ({ email: "empresa@teste" }) }));
vi.mock("@/lib/email", () => ({ sendEmail, getSiteUrl: () => "https://site.teste" }));
vi.mock("@/lib/upload-form", () => ({ storeFormImages: async () => ({ urls: [] }) }));

import { sendChatAsCompany, sendChatAsCustomer } from "./customer-chat";
import { saveServicesContent } from "./admin-services";
import { sendNewsletter, unsubscribeNewsletter } from "./newsletter";
import { unsubscribeToken } from "@/lib/newsletter";
import { DEFAULT_SERVICES_CONTENT } from "@/lib/services-content";

const form = (o: Record<string, string>) => {
  const fd = new FormData();
  for (const [k, v] of Object.entries(o)) fd.set(k, v);
  return fd;
};
beforeEach(() => vi.clearAllMocks());

describe("saveServicesContent", () => {
  const D = DEFAULT_SERVICES_CONTENT;
  const all = (machines: unknown) => form({ machinesTitle: "Máquinas", machines: JSON.stringify(machines), transport: JSON.stringify(D.transport), trades: JSON.stringify(D.trades), photos: JSON.stringify(D.photos) });

  it("saves the list as edited, one line per point", async () => {
    const r = await saveServicesContent(undefined, all([{ name: "Grua 20 t", kind: "Gruas", capacity: "20 toneladas", description: "x", specs: "Obra\nPorto\n", image: "javascript:alert(1)" }]));
    expect(r?.ok).toBe(true);
    const { machines, trades, machinesTitle } = db.siteSettings.upsert.mock.calls[0][0].update.servicesContent;
    expect(machines).toEqual([{ name: "Grua 20 t", kind: "Gruas", capacity: "20 toneladas", description: "x", specs: ["Obra", "Porto"], image: "" }]);
    expect(trades).toHaveLength(D.trades.length);
    expect(machinesTitle).toBe("Máquinas");
  });

  it("keeps an emptied list empty and refuses nameless or repeated items", async () => {
    expect((await saveServicesContent(undefined, all([])))?.ok).toBe(true);
    expect(db.siteSettings.upsert.mock.calls[0][0].update.servicesContent.machines).toEqual([]);
    expect((await saveServicesContent(undefined, all([{ name: "" }])))?.message).toContain("item 1");
    expect((await saveServicesContent(undefined, all([{ name: "Grua" }, { name: "grua" }])))?.message).toContain("já existe");
    expect(db.siteSettings.upsert).toHaveBeenCalledTimes(1);
  });

  it("is only for the admin", async () => {
    requireAdmin.mockRejectedValueOnce(new Error("sem acesso"));
    await expect(saveServicesContent(undefined, all([]))).rejects.toThrow("sem acesso");
    expect(db.siteSettings.upsert).not.toHaveBeenCalled();
  });
});

describe("customer chat", () => {
  it("emails the company once while its messages wait to be read", async () => {
    db.customerMessage.count.mockResolvedValueOnce(0).mockResolvedValueOnce(1);
    expect(await sendChatAsCustomer("peca-p1", undefined, form({ body: "Olá" }))).toEqual({ ok: true });
    await sendChatAsCustomer("peca-p1", undefined, form({ body: "Ainda aí?" }));
    expect(db.customerMessage.create).toHaveBeenCalledTimes(2);
    expect(db.customerMessage.create.mock.calls[0][0].data).toMatchObject({ userId: "u1", topicKey: "peca-p1", topicLabel: "Filtro (F1)", author: "CLIENTE", body: "Olá" });
    expect(sendEmail).toHaveBeenCalledTimes(1);
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: "empresa@teste", replyTo: "ana@teste" }));
  });

  it("answers the customer and refuses an empty message", async () => {
    db.user.findUnique.mockResolvedValue({ id: "u1", name: "Ana", email: "ana@teste" });
    db.customerMessage.count.mockResolvedValue(0);
    expect((await sendChatAsCompany("u1", "peca-p1", undefined, form({ body: " " })))?.errors?.body).toBeTruthy();
    expect(await sendChatAsCompany("u1", "peca-p1", undefined, form({ body: "Bom dia <b>" }))).toEqual({ ok: true });
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: "ana@teste", html: expect.stringContaining("Bom dia &lt;b&gt;") }));
  });
});

describe("subject of a conversation", () => {
  it("refuses a message about nothing, about a quote, or about someone else's order", async () => {
    db.order.findUnique.mockResolvedValue({ id: "o1", userId: "outro" });
    db.quoteRequest.findUnique.mockResolvedValue({ id: "q1", userId: "u1" });
    for (const key of ["", "geral", "servico-inventado", "encomenda-ALB-1", "cotacao-COT-1"]) {
      expect((await sendChatAsCustomer(key, undefined, form({ body: "Olá" })))?.message).toContain("assunto");
    }
    expect(db.customerMessage.create).not.toHaveBeenCalled();
  });
});

describe("newsletter", () => {
  it("sends in groups, each email with its own way out", async () => {
    db.newsletterSubscriber.findMany.mockResolvedValueOnce(Array.from({ length: 10 }, (_, i) => ({ id: `s${i}`, email: `s${i}@teste` })));
    const issue = { subject: "Novidades", body: "Texto da newsletter" };
    expect(await sendNewsletter(issue, null)).toEqual({ sent: 10, failed: 0, next: "s9" });
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({ to: "s3@teste", html: expect.stringContaining(`id=s3&t=${unsubscribeToken("s3")}`) }));
    expect((await sendNewsletter({ subject: "", body: "" }, null)).error).toBeTruthy();
  });

  it("removes a subscriber only with a valid link", async () => {
    await unsubscribeNewsletter("s1", "errado");
    expect(db.newsletterSubscriber.deleteMany).not.toHaveBeenCalled();
    await unsubscribeNewsletter("s1", unsubscribeToken("s1"));
    expect(db.newsletterSubscriber.deleteMany).toHaveBeenCalledWith({ where: { id: "s1" } });
  });
});
