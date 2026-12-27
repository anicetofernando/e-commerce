import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }), usePathname: () => "/conta/mensagens", redirect() {} }));
vi.mock("@/lib/db", () => ({ prisma: {} }));
vi.mock("@/lib/auth", () => ({}));
vi.mock("@/lib/data", () => ({}));
vi.mock("@/lib/email", () => ({}));
vi.mock("@/lib/cloudinary", () => ({}));
vi.mock("@/lib/upload-form", () => ({}));

import { ServicesContentForm } from "./services-content-form";
import { SiteSettingsForm } from "./site-settings-form";
import { PagesContentForm } from "./pages-content-form";
import { AccountNav } from "@/components/account/account-nav";
import { DEFAULT_SERVICES_CONTENT } from "@/lib/services-content";
import { DEFAULT_PAGES_CONTENT } from "@/lib/pages-content";
import { DEFAULT_HOME_STATS } from "@/lib/site-content";

it("draws the services form with every list ready to send", () => {
  const html = renderToString(createElement(ServicesContentForm, { content: DEFAULT_SERVICES_CONTENT }));
  for (const name of ["machines", "transport", "trades", "photos", "partsBanner"]) expect(html).toContain(`name="${name}"`);
  expect(html).toContain("Manitou MT1435");
});

it("draws the company figures with what the system counts", () => {
  const settings = { homeStats: DEFAULT_HOME_STATS, foundedYear: 0 } as unknown as Parameters<typeof SiteSettingsForm>[0]["settings"];
  const html = renderToString(createElement(SiteSettingsForm, { settings, figures: { anos: null, empresas: 19, provincias: 3, pecas: 53 } }));
  expect(html).toContain("Escreva o ano em que a empresa começou.");
  expect(html).toContain("53");
  expect(html).toContain('name="stat_auto_3"');
});

it("draws the pages form with an icon for each value", () => {
  const html = renderToString(createElement(PagesContentForm, { content: DEFAULT_PAGES_CONTENT } as Parameters<typeof PagesContentForm>[0]));
  expect(html.match(/about_value_\d_icon"/g)?.length).toBeGreaterThanOrEqual(4);
});

it("hides orders from customers who only ask for quotes, and marks new messages", () => {
  const html = renderToString(createElement(AccountNav, { orders: false, unread: { cotacoes: 0, mensagens: 2 } }));
  expect(html).not.toContain("/conta/pedidos");
  expect(html).toMatch(/Mensagens.*?>2</);
});
