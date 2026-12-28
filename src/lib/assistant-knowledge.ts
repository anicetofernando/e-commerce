import type { AssistantEntry, AssistantFacts } from "./assistant-answer";
import { SERVICE_KEYS, type PagesContent } from "./pages-content";
import type { ServicesContent } from "./services-content";

type Post = { title: string; slug: string; excerpt: string; content: string };

/** The three services, each with the names of what it offers. */
export function serviceFacts(pages: PagesContent, services: ServicesContent): AssistantFacts["services"] {
  const details = {
    aluguer: [...new Set(services.machines.map((m) => m.kind))].filter((k) => k !== "Outro equipamento"),
    transporte: services.transport.map((u) => u.name),
    manutencao: services.trades.map((x) => x.name),
  };
  return SERVICE_KEYS.map((key) => ({ key, title: pages.services.items[key].title, description: pages.services.items[key].description, details: details[key] }));
}

const firstSentence = (s: string) => s.match(/^[^]*?[.!?](?=\s|$)/)?.[0] ?? s;

/** Everything written on the site, for the questions that no fixed answer covers. */
export function siteKnowledge(pages: PagesContent, services: ServicesContent, posts: Post[]): AssistantEntry[] {
  const page = (title: string, answer: string, href: string, more: string[] = []): AssistantEntry => ({ kind: "pagina", title, answer, href, more });
  return [
    ...services.machines.map((m): AssistantEntry => ({ kind: "maquina", title: m.name, capacity: m.capacity, answer: m.description, more: [m.kind, ...m.specs], href: "/servicos/aluguer" })),
    ...services.transport.map((u): AssistantEntry => ({ kind: "transporte", title: u.name, capacity: u.capacity, answer: u.description, more: u.specs, href: "/servicos/transporte" })),
    ...services.trades.map((x): AssistantEntry => ({ kind: "oficina", title: x.name, answer: x.description, more: x.specs, href: "/servicos/manutencao" })),
    ...pages.about.values.map((v) => page(v.title, v.text, "/sobre")),
    ...pages.about.story.map((s) => page(pages.about.storyTitle, s, "/sobre")),
    page("Galeria", "Publicamos as fotos e os vídeos das comemorações, aniversários e eventos da empresa na galeria.", "/galeria"),
    ...posts.map((p) => page(p.title, p.excerpt, `/blog/${p.slug}`, [p.content])),
    ...pages.faq.items.map((i) => page(i.question.replace(/\?$/, ""), i.answer, "/sobre#perguntas")),
    // Legal texts are long: the start is quoted, the whole section is in the link.
    ...pages.terms.sections.map((s) => page(s.title, firstSentence(s.text), "/termos-condicoes", [s.text])),
    ...pages.privacy.sections.map((s) => page(s.title, firstSentence(s.text), "/politica-privacidade", [s.text])),
  ];
}
