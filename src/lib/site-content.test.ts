import { describe, expect, it } from "vitest";
import { DEFAULT_HOME_STATS, formatStatNumber, readHomeStats } from "@/lib/site-content";
import { contactToken, fillContactTokens } from "@/lib/email-contact";

describe("readHomeStats", () => {
  it("uses the defaults while nothing was saved", () => {
    expect(readHomeStats([])).toEqual(DEFAULT_HOME_STATS);
    expect(readHomeStats(null)).toEqual(DEFAULT_HOME_STATS);
  });

  it("keeps saved rows and drops rows without a label", () => {
    expect(readHomeStats([{ value: 20, suffix: "+", label: "Anos" }, { value: 5, suffix: "", label: "" }])).toEqual([
      { value: 20, suffix: "+", label: "Anos" },
    ]);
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
