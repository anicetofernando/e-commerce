import { describe, expect, it } from "vitest";
import { almost, answerQuestion, stem, type AssistantFacts } from "./assistant-answer";
import { CONTACT_INFO } from "./constants";
import { serviceFacts, siteKnowledge } from "./assistant-knowledge";
import { DEFAULT_PAGES_CONTENT } from "./pages-content";
import { DEFAULT_SERVICES_CONTENT } from "./services-content";

const { faq, about } = DEFAULT_PAGES_CONTENT;
const part = (name: string, sku: string, category: string, models: string[] = [], price: string | null = null) => ({
  name, slug: sku.toLowerCase(), sku, oem: [], category, condition: "NOVO", price, available: true, models,
});

const facts: AssistantFacts = {
  company: CONTACT_INFO.companyName,
  address: CONTACT_INFO.address,
  phones: [CONTACT_INFO.phonePrimary, CONTACT_INFO.phoneSecondary],
  whatsapp: CONTACT_INFO.whatsapp,
  email: CONTACT_INFO.email,
  hours: CONTACT_INFO.hours,
  about: about.story[0],
  quoteOnly: true,
  services: serviceFacts(DEFAULT_PAGES_CONTENT, DEFAULT_SERVICES_CONTENT),
  knowledge: siteKnowledge(DEFAULT_PAGES_CONTENT, DEFAULT_SERVICES_CONTENT, [{ title: "Quando trocar o filtro de ar", slug: "filtro-ar", excerpt: "Sinais de desgaste.", content: "" }]),
  faq: faq.items,
  categories: [
    { name: "Filtros", slug: "filtros" },
    { name: "Motor", slug: "motor" },
    { name: "Sistema Elétrico", slug: "eletrico" },
  ],
  brands: [
    { name: "Caterpillar", slug: "caterpillar", models: [{ id: "m1", name: "320D" }] },
    { name: "Bobcat", slug: "bobcat", models: [{ id: "m2", name: "S650" }] },
  ],
  products: [
    part("Filtro de Óleo do Motor", "ALB-FL-5001", "Filtros", ["m1"]),
    part("Filtro de Ar Primário", "ALB-FL-5002", "Filtros"),
    part("Bateria 12V 200Ah Alta Descarga", "ALB-EL-4001", "Sistema Elétrico", [], "18.000 MT"),
    part("Alternador 24V 90A", "ALB-EL-4002", "Sistema Elétrico"),
  ],
};
const ask = (...questions: string[]) => answerQuestion(questions, facts, "pt");

describe("answerQuestion", () => {
  it.each([
    ["A que horas abrem?", "08h00"],
    ["Qual é o horário de atendimento?", "08h00"],
    ["horario de trabalho", "08h00"],
    ["horas", "08h00"],
    ["estão abertos ao sábado?", "08h00"],
    ["até que horas trabalham na sexta-feira?", "08h00"],
    ["horario de funcionamento da loja hoje", "08h00"],
    ["what are your working hours", "08:00"],
    ["alugam compressores?", "Compressor de ar"],
    ["qual é a capacidade da Manitou?", "3,5 toneladas"],
    ["quanto suporta o camião?", "30 toneladas"],
    ["fazem soldadura?", "Serralheiro"],
    ["preciso de um pintor", "Pintor"],
    ["têm mecânico?", "Mecânico"],
    ["trocam pneus?", "Pneus"],
    ["qual é o número de telefone?", CONTACT_INFO.phonePrimary],
    ["onde ficam?", CONTACT_INFO.address],
    ["alugam empilhadores?", "Sim, alugamos empilhadores"],
    ["alugam gruas?", "Não temos gruas"],
    ["transportam máquinas para Chimoio?", "/cotacao?tipo=transporte"],
    ["a minha escavadora não arranca", "técnico"],
    ["têm filtros de óleo?", "/produto/alb-fl-5001"],
    ["ALB-FL-5002", "/produto/alb-fl-5002"],
    ["quanto custa a bateria?", "18.000 MT"],
    ["filtro de óleo para cat 320D", "Indicado para Caterpillar 320D"],
    ["têm peças para bobcat?", "não temos no catálogo"],
    ["correia do alternador", "Não encontrei essa peça"],
    ["entregam em Tete?", "todas as províncias"],
    ["quero ver a minha cotação", "/entrar"],
    ["emitem factura?", "Não tenho essa informação confirmada"],
    ["alugan enpilhadores", "Sim, alugamos empilhadores"],
    ["Do you rent forklifts?", "Yes, we rent forklifts"],
  ])("%s", (question, expected) => expect(ask(question)).toContain(expected));

  it.each(["qual é a capital de França?", "quanto custa um iPhone?", "alugam casas para férias?", "quanto é 2+2?", "escreve um poema", "asdfgh", "?"])(
    "declines what is not about the company: %s",
    (question) => expect(ask(question)).toContain("não posso ajudar com esse assunto"),
  );

  it("reads a short follow-up with the question before it", () => {
    expect(ask("Alugam empilhadores?", "e escavadoras?")).toContain("Não temos escavadoras");
    expect(ask("Têm baterias?", "e o preço?")).toContain("18.000 MT");
  });

  it("uses what the admin writes in the questions page", () => {
    const own = { ...facts, faq: [{ question: "Fazem formação de operadores?", answer: "Sim, todos os meses." }] };
    expect(answerQuestion(["vocês fazem formação para operadores?"], own, "pt")).toBe("Sim, todos os meses.");
  });
});

it("stem and almost forgive plurals and typing mistakes", () => {
  expect(["filtros", "travoes", "motores"].map(stem)).toEqual(["filtro", "travao", "motor"]);
  expect([almost("preso", "preco"), almost("entrgam", "entregam"), almost("casa", "caixa")]).toEqual([true, true, false]);
});
