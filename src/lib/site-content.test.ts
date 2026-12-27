import { describe, expect, it } from "vitest";
import { DEFAULT_HOME_STATS, formatStatNumber, countCompanies, resolveStats, yearsSince, readHomeStats } from "@/lib/site-content";
import { contactToken, fillContactTokens } from "@/lib/email-contact";

describe("readHomeStats", () => {
  it("uses the defaults while nothing was saved", () => {
    expect(readHomeStats([])).toEqual(DEFAULT_HOME_STATS);
    expect(readHomeStats(null)).toEqual(DEFAULT_HOME_STATS);
  });

  it("keeps saved rows and drops rows without a label", () => {
    expect(readHomeStats([{ value: 20, suffix: "+", label: "Anos" }, { value: 5, suffix: "", label: "" }])).toEqual([
      { value: 20, suffix: "+", label: "Anos", source: "", auto: false },
    ]);
  });

  it("gives a row saved before with its original label the figure it counts", () => {
    expect(readHomeStats([{ value: 2000, suffix: "+", label: "Peças em catálogo" }])[0]).toMatchObject({ source: "pecas", auto: true });
  });

  it("counts when automatic and falls back to the typed number when it cannot", () => {
    const stats = readHomeStats([
      { value: 15, suffix: "+", label: "Anos", source: "anos", auto: true },
      { value: 300, suffix: "+", label: "Peças", source: "pecas", auto: true },
      { value: 11, suffix: "", label: "Províncias", source: "provincias", auto: false },
    ]);
    expect(resolveStats(stats, { anos: null, pecas: 42, empresas: 0, provincias: 3 }).map((s) => `${s.value}${s.suffix}`)).toEqual(["15+", "42", "11"]);
    expect(yearsSince(2009, new Date("2026-06-01"))).toBe(17);
    expect(yearsSince(0)).toBeNull();
    expect(countCompanies(["Cornelder, Lda", "CORNELDER", null, " ", "Yara"])).toBe(2);
  });
});

describe("formatStatNumber", () => {
  it("groups thousands with a dot", () => {
    expect(formatStatNumber(2000)).toBe("2.000");
    expect(formatStatNumber(15)).toBe("15");
    expect(formatStatNumber(1250000)).toBe("1.250.000");
  });
});

describe("fillContactTokens", () => {
  const contact = {
    companyName: "Albimaq, Lda",
    phonePrimary: "+258 84 000 0000",
    phoneSecondary: "",
    whatsapp: "+258 86 111 2222",
    email: "info@albimaq.co.mz",
    address: "Beira",
    hours: "08h-17h",
  };

  it("puts the panel's contacts into the email", () => {
    const html = `<a href="tel:${contactToken("phonePrimary", "tel")}">${contactToken("phonePrimary")}</a> wa.me/${contactToken("whatsapp", "digits")}`;
    expect(fillContactTokens(html, contact)).toBe('<a href="tel:+258840000000">+258 84 000 0000</a> wa.me/258861112222');
  });

  it("leaves unknown placeholders alone", () => {
    expect(fillContactTokens("50%%x%%", contact)).toBe("50%%x%%");
  });
});

import { DEFAULT_HOME_CONTENT, readHomeContent } from "@/lib/home-content";

describe("readHomeContent", () => {
  it("uses the original texts while nothing was saved", () => {
    expect(readHomeContent({})).toEqual(DEFAULT_HOME_CONTENT);
  });

  it("keeps edited texts and refills empty ones", () => {
    const c = readHomeContent({
      ctaBandTitle: "  Novo título  ",
      ctaBandText: "",
      activities: { aluguer: { title: "Aluguer", image: "javascript:alert(1)" } },
      testimonials: [{ quote: "Muito bom", name: "Ana", role: "" }, { quote: "", name: "Sem texto" }],
    });
    expect(c.ctaBandTitle).toBe("Novo título");
    expect(c.ctaBandText).toBe(DEFAULT_HOME_CONTENT.ctaBandText);
    expect(c.testimonials).toEqual([{ quote: "Muito bom", name: "Ana", role: "" }]);
    expect(c.activities.aluguer.image).toBe(DEFAULT_HOME_CONTENT.activities.aluguer.image);
  });

  it("accepts a Cloudinary image", () => {
    const url = "https://res.cloudinary.com/diuvx2x1/image/upload/v1/pagina-inicial/a.jpg";
    expect(readHomeContent({ activities: { pecas: { image: url } } }).activities.pecas.image).toBe(url);
  });
});

import { DEFAULT_PAGES_CONTENT, readPagesContent, toParagraphs } from "@/lib/pages-content";

describe("readPagesContent", () => {
  it("uses the original texts while nothing was saved", () => {
    expect(readPagesContent({})).toEqual(DEFAULT_PAGES_CONTENT);
  });

  it("keeps the FAQ as saved, dropping half-filled questions", () => {
    const c = readPagesContent({
      faq: { items: [{ question: "Q1", answer: "A1" }, { question: "Só pergunta", answer: "" }] },
    });
    expect(c.faq.items).toEqual([{ question: "Q1", answer: "A1" }]);
    expect(readPagesContent({ faq: { items: [] } }).faq.items).toEqual([]);
  });

  it("refills empty service fields and rejects unsafe images", () => {
    const c = readPagesContent({ services: { items: { aluguer: { title: "", image: "http://x.com/a.png" } } } });
    expect(c.services.items.aluguer.title).toBe(DEFAULT_PAGES_CONTENT.services.items.aluguer.title);
    expect(c.services.items.aluguer.image).toBe(DEFAULT_PAGES_CONTENT.services.items.aluguer.image);
  });
});

describe("toParagraphs", () => {
  it("splits at blank lines and joins wrapped lines", () => {
    expect(toParagraphs("Um\ncontinua\n\n\nDois\n")).toEqual(["Um continua", "Dois"]);
  });
});

describe("readPagesContent legal pages", () => {
  it("keeps the sections as saved and the defaults otherwise", () => {
    expect(readPagesContent({}).terms.sections.length).toBe(DEFAULT_PAGES_CONTENT.terms.sections.length);
    const c = readPagesContent({ privacy: { title: "", sections: [{ title: "Única", text: "Texto\n\nSegundo" }] } });
    expect(c.privacy.title).toBe("Política de Privacidade");
    expect(c.privacy.sections).toEqual([{ title: "Única", text: "Texto\n\nSegundo" }]);
  });
});
