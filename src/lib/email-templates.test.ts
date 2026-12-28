import { describe, expect, it } from "vitest";
import { escapeHtml, newContactAdminEmail, newOrderAdminEmail, orderStatusEmail, shouldNotifyOrderStatus } from "./email-templates";

const base = { orderNumber: "ALB-123", customerName: "Ana" };

describe("orderStatusEmail", () => {
  it("puts the order number and status in the subject", () => {
    expect(orderStatusEmail({ ...base, status: "ENVIADA" }).subject).toBe("Encomenda ALB-123: Enviada");
  });
  it("shows tracking number and carrier when shipped", () => {
    const { html } = orderStatusEmail({ ...base, status: "ENVIADA", trackingNumber: "DHL999", carrier: "DHL" });
    expect(html).toContain("DHL999");
    expect(html).toContain("(DHL)");
  });
  it("leaves tracking out for other statuses", () => {
    expect(orderStatusEmail({ ...base, status: "ENTREGUE", trackingNumber: "DHL999" }).html).not.toContain("DHL999");
  });
  it("links to the account only when there is one", () => {
    expect(orderStatusEmail({ ...base, status: "CONFIRMADA", ordersUrl: "https://x/conta/pedidos" }).html).toContain(
      "https://x/conta/pedidos",
    );
    expect(orderStatusEmail({ ...base, status: "CONFIRMADA" }).html).not.toContain("Ver as minhas encomendas");
  });
  it("escapes what people typed", () => {
    const { html } = orderStatusEmail({ ...base, customerName: "<b>x</b>", status: "ENVIADA", trackingNumber: "<i>" });
    expect(html).not.toContain("<b>x</b>");
    expect(html).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(html).not.toContain("<i>");
  });
});

describe("shouldNotifyOrderStatus", () => {
  it("does not email about a return to pending", () => {
    expect(shouldNotifyOrderStatus("PENDENTE")).toBe(false);
    expect(shouldNotifyOrderStatus("ENVIADA")).toBe(true);
  });
});

describe("escapeHtml", () => {
  it("escapes quotes and ampersands", () => {
    expect(escapeHtml(`a&"'`)).toBe("a&amp;&quot;&#39;");
  });
});

describe("company notices", () => {
  it("carries the contact message, escaped", () => {
    const html = newContactAdminEmail(
      { name: "<b>Ana</b>", email: "ana@x.mz", phone: "841234567", subject: "Filtro", message: "Olá\nPreciso <i>já</i>" },
      "https://x/admin/mensagens",
    );
    expect(html).not.toContain("<b>Ana</b>");
    expect(html).toContain("Olá<br />Preciso &lt;i&gt;já&lt;/i&gt;");
    expect(html).toContain("https://x/admin/mensagens");
  });
  it("lists what was ordered", () => {
    const html = newOrderAdminEmail({
      ...base, customerEmail: "ana@x.mz", customerPhone: "841234567", payment: "M-Pesa", total: "10 MTn",
      items: [{ name: "Filtro", quantity: 2 }], adminUrl: "https://x/admin/encomendas/1",
    });
    expect(html).toContain("2 × Filtro");
    expect(html).toContain("ALB-123");
  });
});
