/**
 * Texts of the Sobre Nós, Serviços and Perguntas Frequentes pages, edited
 * in admin/paginas and stored as JSON on SiteSettings. Missing or empty
 * fields fall back to the defaults below (the FAQ list is kept as saved,
 * so questions can be removed).
 */

export type TextItem = { title: string; text: string };
export type FaqItem = { question: string; answer: string };
export type ServiceKey = "aluguer" | "transporte" | "manutencao";
export const SERVICE_KEYS: ServiceKey[] = ["aluguer", "transporte", "manutencao"];
export type ServiceContent = { title: string; description: string; image: string; imageAlt: string; button: string; banner: string; photos: string[]; details: string[] };
export const MAX_DETAILS = 12;

export type PagesContent = {
  about: {
    title: string;
    storyTitle: string;
    story: string[];
    button: string;
    image: string;
    valuesTitle: string;
    values: TextItem[];
  };
  services: {
    title: string;
    intro: string;
    items: Record<ServiceKey, ServiceContent>;
  };
  faq: {
    title: string;
    intro: string;
    items: FaqItem[];
  };
  contact: {
    title: string;
    intro: string;
    formTitle: string;
    infoTitle: string;
    whatsappTitle: string;
    whatsappText: string;
  };
  terms: LegalPage;
  privacy: LegalPage;
  footer: {
    institutionalTitle: string;
    categoriesTitle: string;
    contactsTitle: string;
    newsletterTitle: string;
    newsletterText: string;
  };
};

/** A legal page: sections numbered automatically; texts may use {email} and {empresa}. */
export type LegalPage = { title: string; updated: string; sections: TextItem[] };
export const MAX_LEGAL_SECTIONS = 30;

export const MAX_FAQ = 30;
export const PAGE_LIMITS = { short: 60, title: 160, text: 600, answer: 1500, paragraph: 1500, legal: 4000 } as const;

export const DEFAULT_PAGES_CONTENT: PagesContent = {
  about: {
    title: "Sobre Nós",
    storyTitle: "A nossa história",
    story: [
      "A Albimaq nasceu do aluguer e manutenção de máquinas de construção e transporte, um setor onde muitas empresas têm dificuldade em encontrar peças de substituição fiáveis e entregues a tempo.",
      "Com base nesse conhecimento prático de oficina, criámos a Albimaq Peças, um catálogo de peças originais e alternativas para escavadoras, retroescavadoras, pás carregadoras, tratores e outro equipamento pesado, com o mesmo rigor técnico que aplicamos na manutenção da nossa própria frota.",
    ],
    button: "Ver Catálogo de Peças",
    image: "/images/empresa/instalacoes.jpg",
    valuesTitle: "Como trabalhamos",
    values: [
      { title: "Qualidade Garantida", text: "Trabalhamos apenas com peças originais e alternativas certificadas, testadas antes do envio." },
      { title: "Logística Nacional", text: "Rede de distribuição que cobre todas as províncias de Moçambique, com prazos claros." },
      { title: "Conhecimento Técnico", text: "Equipa com experiência prática em manutenção de equipamento pesado, não apenas em vendas." },
      { title: "Relação de Longo Prazo", text: "Acompanhamos as necessidades de manutenção da sua frota, não apenas uma venda pontual." },
    ],
  },
  services: {
    title: "Serviços",
    intro: "Aluguer, transporte, manutenção e reparação de equipamento pesado.",
    items: {
      aluguer: {
        title: "Aluguer de Máquinas",
        description:
          "Empilhadores, mini-carregadoras, pás carregadoras e manipuladores telescópicos disponíveis para aluguer de curta ou longa duração, com apoio técnico incluído.",
        image: "/servicos/aluguer.png",
        imageAlt: "Frota de máquinas disponíveis para aluguer: empilhador, mini-carregadora, pá carregadora e manipulador telescópico",
        button: "Pedir Orçamento",
        banner: "/images/empresa/aluguer-manitou.jpg",
        photos: ["/images/empresa/aluguer-empilhador.jpg", "/images/empresa/aluguer-armazem.jpg"],
        details: ["Empilhadores", "Mini-carregadoras", "Pás carregadoras", "Manipuladores telescópicos"],
      },
      transporte: {
        title: "Transporte de Máquinas",
        description:
          "Movimentação de empilhadores, pás carregadoras e outro equipamento pesado em veículo articulado próprio, com todas as condições de segurança até à obra.",
        image: "/servicos/transporte.png",
        imageAlt: "Empilhador transportado num semirreboque de plataforma baixa",
        button: "Pedir Orçamento",
        banner: "/images/hero-photos/transporte.jpg",
        photos: [],
        details: ["Empilhadores", "Pás carregadoras", "Outro equipamento pesado"],
      },
      manutencao: {
        title: "Manutenção e Reparação",
        description:
          "Diagnóstico, manutenção preventiva e reparação de sistemas hidráulicos, motores e transmissões, feita por técnicos experientes.",
        image: "/servicos/manutencao.png",
        imageAlt: "Técnicos a fazer manutenção ao motor de uma pá carregadora, com ferramentas e peças no chão",
        button: "Pedir Orçamento",
        banner: "/images/empresa/reparacao.jpg",
        photos: [],
        details: ["Diagnóstico de avarias", "Manutenção preventiva", "Sistemas hidráulicos", "Motores", "Transmissões"],
      },
    },
  },
  faq: {
    title: "Perguntas Frequentes",
    intro: "Respostas rápidas às dúvidas mais comuns sobre compatibilidade, entregas, pagamentos e garantia.",
    items: [
      {
        question: "Como sei se uma peça é compatível com a minha máquina?",
        answer:
          'Cada peça no nosso catálogo indica a marca e o(s) modelo(s) de máquina compatíveis, além do número OEM e referências cruzadas. Também pode usar o localizador "Encontrar por Máquina" para filtrar peças pela marca e modelo do seu equipamento. Em caso de dúvida, contacte a nossa equipa técnica com o número de série da máquina.',
      },
      {
        question: "Quais são os métodos de pagamento disponíveis?",
        answer:
          "Aceitamos transferência bancária, M-Pesa, e-Mola, numerário na entrega (sujeito a confirmação e disponibilidade na sua zona) e cartão internacional de débito/crédito, processado de imediato online. Para os restantes métodos, após finalizar a encomenda, a nossa equipa entra em contacto para confirmar os detalhes do pagamento.",
      },
      {
        question: "Para onde fazem entregas e quanto tempo demora?",
        answer:
          "Entregamos em todas as províncias de Moçambique. Encomendas para a Área Metropolitana de Maputo chegam geralmente em 1 a 3 dias úteis; outras províncias entre 3 a 7 dias úteis, dependendo da disponibilidade de stock e da localização.",
      },
      {
        question: "As peças têm garantia?",
        answer:
          "Sim. A maioria das peças novas tem garantia entre 3 a 12 meses contra defeitos de fabrico, indicada na página do produto. Peças recondicionadas têm garantia específica, também indicada individualmente.",
      },
      {
        question: "Vendem apenas peças novas?",
        answer:
          "Trabalhamos principalmente com peças novas, mas também disponibilizamos peças recondicionadas e usadas em bom estado para determinados componentes de maior valor, como turbocompressores, sempre identificadas claramente no produto.",
      },
      {
        question: "Fazem vendas por grosso para empresas e frotas?",
        answer:
          "Sim. Para empresas com frotas de equipamento, oferecemos condições comerciais específicas para compras recorrentes ou em maior volume. Contacte a nossa equipa comercial para uma proposta personalizada.",
      },
      {
        question: "Posso devolver ou trocar uma peça?",
        answer:
          "Aceitamos trocas em até 7 dias após a receção, desde que a peça esteja na embalagem original e sem sinais de instalação, exceto em casos de defeito de fabrico, que seguem os termos de garantia.",
      },
    ],
  },
  contact: {
    title: "Entre em Contacto",
    intro: "Tem dúvidas sobre compatibilidade de uma peça ou precisa de um orçamento? A nossa equipa técnica está pronta para ajudar.",
    formTitle: "Envie-nos uma Mensagem",
    infoTitle: "Informações de Contacto",
    whatsappTitle: "Fale connosco no WhatsApp",
    whatsappText: "Resposta rápida para dúvidas sobre peças",
  },
  terms: {
    title: "Termos e Condições",
    updated: "julho de 2026",
    sections: [
      {
        title: "Introdução",
        text: "Estes Termos e Condições regulam o acesso e utilização do site da Albimaq Peças ({empresa}), incluindo a compra de produtos através da nossa loja online. Ao aceder ou efetuar uma compra no nosso site, o utilizador aceita integralmente estes termos.",
      },
      {
        title: "Produtos e Disponibilidade",
        text: "Fazemos todos os esforços para garantir que a descrição, especificações e disponibilidade dos produtos apresentados são exatas. No entanto, a disponibilidade de stock pode variar e será confirmada pela nossa equipa após a submissão da encomenda.",
      },
      {
        title: "Compatibilidade das Peças",
        text: "As indicações de compatibilidade (marca, modelo, número OEM e referências cruzadas) têm caráter informativo, baseado nos dados disponíveis dos fabricantes. Recomendamos a confirmação com a nossa equipa técnica antes da compra em casos de dúvida, através do número de série da máquina.",
      },
      {
        title: "Preços e Pagamento",
        text: "Todos os preços apresentados estão expressos em Meticais (MZN) e podem ser alterados sem aviso prévio. O pagamento pode ser efetuado por transferência bancária, M-Pesa, e-Mola, numerário na entrega ou cartão internacional de débito/crédito, conforme disponibilidade e confirmação da encomenda. O pagamento por cartão internacional é processado em USD, à taxa de câmbio em vigor.",
      },
      {
        title: "Entregas",
        text: "Realizamos entregas em todo o território de Moçambique. Os prazos de entrega apresentados são estimativas e podem variar consoante a localização, disponibilidade de stock e condições logísticas.",
      },
      {
        title: "Trocas, Devoluções e Garantia",
        text: "Aceitamos pedidos de troca até 7 dias após a receção do produto, desde que este se encontre na embalagem original e sem sinais de uso ou instalação. Peças com defeito de fabrico estão cobertas pela garantia indicada na respetiva página do produto.",
      },
      {
        title: "Conta de Utilizador",
        text: "O utilizador é responsável por manter a confidencialidade das credenciais da sua conta e por todas as atividades realizadas através dela.",
      },
      {
        title: "Lei Aplicável",
        text: "Estes Termos e Condições regem-se pela legislação da República de Moçambique. Quaisquer litígios serão submetidos aos tribunais competentes moçambicanos.",
      },
      {
        title: "Contactos",
        text: "Para questões relacionadas com estes Termos e Condições, contacte-nos através de {email}.",
      },
    ],
  },
  privacy: {
    title: "Política de Privacidade",
    updated: "julho de 2026",
    sections: [
      {
        title: "Dados que Recolhemos",
        text: "Recolhemos os dados fornecidos diretamente por si ao criar uma conta, efetuar uma encomenda ou submeter um formulário de contacto: nome, email, telefone, endereço de entrega e, quando aplicável, dados da empresa (NUIT).",
      },
      {
        title: "Finalidade do Tratamento",
        text: "Utilizamos os seus dados para processar encomendas, gerir a sua conta, prestar apoio ao cliente, confirmar compatibilidade de peças e, com o seu consentimento, enviar comunicações comerciais através da newsletter.",
      },
      {
        title: "Partilha de Dados",
        text: "Não vendemos os seus dados pessoais a terceiros. Os dados podem ser partilhados com parceiros logísticos exclusivamente para efeitos de entrega da sua encomenda.",
      },
      {
        title: "Segurança",
        text: "Adotamos medidas técnicas e organizativas adequadas para proteger os seus dados pessoais contra acesso não autorizado, perda ou divulgação indevida, incluindo encriptação de palavras-passe.",
      },
      {
        title: "Os Seus Direitos",
        text: "Pode solicitar a qualquer momento o acesso, retificação ou eliminação dos seus dados pessoais, bem como retirar o consentimento para comunicações de marketing, contactando-nos através de {email}.",
      },
      {
        title: "Cookies",
        text: "Utilizamos cookies essenciais para o funcionamento do site, nomeadamente para manter a sessão da sua conta e o conteúdo do carrinho de compras.",
      },
      {
        title: "Alterações a Esta Política",
        text: "Esta política pode ser atualizada periodicamente. Recomendamos a consulta regular desta página para se manter informado sobre eventuais alterações.",
      },
    ],
  },
  footer: {
    institutionalTitle: "Institucional",
    categoriesTitle: "Categorias",
    contactsTitle: "Contactos",
    newsletterTitle: "Newsletter",
    newsletterText: "Receba novidades e promoções por email.",
  },
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const str = (v: unknown, fallback: string, max: number) => clean(v, max) || fallback;

function imagePath(v: unknown, fallback: string) {
  if (typeof v !== "string") return fallback;
  const s = v.trim();
  return /^\/[\w\-./]+$/.test(s) || /^https:\/\/res\.cloudinary\.com\/[^\s"']+$/.test(s) ? s : fallback;
}

/** Splits a text box into paragraphs at blank lines. */
export function toParagraphs(text: string) {
  return text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\s*\r?\n\s*/g, " ").trim())
    .filter(Boolean);
}

/** A legal page as saved (sections kept as saved, so they can be removed); never saved → defaults. */
function readLegal(raw: unknown, d: LegalPage): LegalPage {
  const r = isObj(raw) ? raw : {};
  const sections = Array.isArray(r.sections)
    ? r.sections
        .filter(isObj)
        .map((it) => ({ title: clean(it.title, PAGE_LIMITS.title), text: clean(it.text, PAGE_LIMITS.legal) }))
        .filter((it) => it.title && it.text)
        .slice(0, MAX_LEGAL_SECTIONS)
    : d.sections;
  return { title: str(r.title, d.title, PAGE_LIMITS.short), updated: str(r.updated, d.updated, PAGE_LIMITS.short), sections };
}

/** Saved content merged over the defaults, every field checked and trimmed. */
export function readPagesContent(raw: unknown): PagesContent {
  const r = isObj(raw) ? raw : {};
  const D = DEFAULT_PAGES_CONTENT;
  const a = isObj(r.about) ? r.about : {};
  const s = isObj(r.services) ? r.services : {};
  const f = isObj(r.faq) ? r.faq : {};
  const sItems = isObj(s.items) ? s.items : {};
  const values = Array.isArray(a.values) ? a.values : [];
  const c = isObj(r.contact) ? r.contact : {};
  const ft = isObj(r.footer) ? r.footer : {};

  const story = (Array.isArray(a.story) ? a.story : []).map((p) => clean(p, PAGE_LIMITS.paragraph)).filter(Boolean).slice(0, 8);

  // The FAQ keeps what was saved (so questions can be deleted); never saved → defaults.
  const faqItems = Array.isArray(f.items)
    ? f.items
        .filter(isObj)
        .map((it) => ({ question: clean(it.question, PAGE_LIMITS.title), answer: clean(it.answer, PAGE_LIMITS.answer) }))
        .filter((it) => it.question && it.answer)
        .slice(0, MAX_FAQ)
    : D.faq.items;

  return {
    about: {
      title: str(a.title, D.about.title, PAGE_LIMITS.title),
      storyTitle: str(a.storyTitle, D.about.storyTitle, PAGE_LIMITS.short),
      story: story.length > 0 ? story : D.about.story,
      button: str(a.button, D.about.button, PAGE_LIMITS.short),
      image: imagePath(a.image, D.about.image),
      valuesTitle: str(a.valuesTitle, D.about.valuesTitle, PAGE_LIMITS.short),
      values: D.about.values.map((d, i) => {
        const v = isObj(values[i]) ? values[i] : {};
        return { title: str(v.title, d.title, PAGE_LIMITS.title), text: str(v.text, d.text, PAGE_LIMITS.text) };
      }),
    },
    services: {
      title: str(s.title, D.services.title, PAGE_LIMITS.title),
      intro: str(s.intro, D.services.intro, PAGE_LIMITS.text),
      items: Object.fromEntries(
        SERVICE_KEYS.map((k) => {
          const it = isObj(sItems[k]) ? sItems[k] : {};
          const d = D.services.items[k];
          const details = (Array.isArray(it.details) ? it.details : [])
            .map((x) => str(x, "", PAGE_LIMITS.title))
            .filter(Boolean)
            .slice(0, MAX_DETAILS);
          return [
            k,
            {
              title: str(it.title, d.title, PAGE_LIMITS.title),
              description: str(it.description, d.description, PAGE_LIMITS.text),
              image: imagePath(it.image, d.image),
              imageAlt: str(it.imageAlt, d.imageAlt, PAGE_LIMITS.title),
              button: str(it.button, d.button, PAGE_LIMITS.short),
              banner: imagePath(it.banner, d.banner),
              photos: d.photos.map((p, n) => imagePath(Array.isArray(it.photos) ? it.photos[n] : "", p)),
              details: details.length > 0 ? details : d.details,
            },
          ];
        }),
      ) as Record<ServiceKey, ServiceContent>,
    },
    faq: {
      title: str(f.title, D.faq.title, PAGE_LIMITS.short),
      intro: str(f.intro, D.faq.intro, PAGE_LIMITS.text),
      items: faqItems,
    },
    contact: {
      title: str(c.title, D.contact.title, PAGE_LIMITS.title),
      intro: str(c.intro, D.contact.intro, PAGE_LIMITS.text),
      formTitle: str(c.formTitle, D.contact.formTitle, PAGE_LIMITS.short),
      infoTitle: str(c.infoTitle, D.contact.infoTitle, PAGE_LIMITS.short),
      whatsappTitle: str(c.whatsappTitle, D.contact.whatsappTitle, PAGE_LIMITS.short),
      whatsappText: str(c.whatsappText, D.contact.whatsappText, PAGE_LIMITS.title),
    },
    terms: readLegal(r.terms, D.terms),
    privacy: readLegal(r.privacy, D.privacy),
    footer: {
      institutionalTitle: str(ft.institutionalTitle, D.footer.institutionalTitle, PAGE_LIMITS.short),
      categoriesTitle: str(ft.categoriesTitle, D.footer.categoriesTitle, PAGE_LIMITS.short),
      contactsTitle: str(ft.contactsTitle, D.footer.contactsTitle, PAGE_LIMITS.short),
      newsletterTitle: str(ft.newsletterTitle, D.footer.newsletterTitle, PAGE_LIMITS.short),
      newsletterText: str(ft.newsletterText, D.footer.newsletterText, PAGE_LIMITS.title),
    },
  };
}
