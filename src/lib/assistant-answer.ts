import { EN } from "./i18n/en";
import { makeTranslate, type Lang } from "./i18n/shared";

/**
 * The site assistant. It has no outside service behind it: it works out what
 * a question is about from its words and answers with the site's own content
 * (admin texts, FAQ and catalogue). What it does not recognise it declines.
 */
export type AssistantProduct = {
  name: string;
  slug: string;
  sku: string;
  oem: string[];
  category: string;
  condition: string;
  /** Null while the price is only given by quotation. */
  price: string | null;
  available: boolean;
  /** Ids of the machine models it fits. */
  models: string[];
};

/** Anything written on the site that can be quoted: a machine, a workshop trade, a news story, a legal section… */
export type AssistantEntry = {
  kind: "maquina" | "transporte" | "oficina" | "pagina";
  title: string;
  /** Weight or size, for machines and vehicles. */
  capacity?: string;
  /** What is said back. */
  answer: string;
  /** Everything else written about it, only searched. */
  more: string[];
  href: string;
};

export type AssistantFacts = {
  company: string;
  address: string;
  phones: string[];
  whatsapp: string;
  email: string;
  hours: string;
  about: string;
  quoteOnly: boolean;
  services: { key: "aluguer" | "transporte" | "manutencao"; title: string; description: string; details: string[] }[];
  faq: { question: string; answer: string }[];
  categories: { name: string; slug: string }[];
  brands: { name: string; slug: string; models: { id: string; name: string }[] }[];
  products: AssistantProduct[];
  knowledge: AssistantEntry[];
};

/** Lower case, no accents, no punctuation. */
export const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Rough singular, enough to match "filtros" with "filtro" and "travões" with "travão". */
export function stem(w: string) {
  if (w.length < 4 || /\d/.test(w)) return w;
  if (/(oes|aes|aos)$/.test(w)) return w.slice(0, -3) + "ao";
  if (/ns$/.test(w)) return w.slice(0, -2) + "m";
  if (/[rz]es$/.test(w)) return w.slice(0, -2);
  if (/ais$/.test(w)) return w.slice(0, -2) + "l";
  return w.replace(/s$/, "");
}

const words = (s: string) => plain(s).split(" ").filter(Boolean);
const stems = (s: string) => words(s).map(stem);

const STOP = new Set(
  stems(
    `a o as os um uma uns umas de do da dos das no na nos nas em para por pelo pela com sem que qual quais quando como onde e ou se eu voces voce vos nos meu minha meus minhas seu sua seus suas este esta esse essa isto isso aquele ao aos la ai aqui ja so tambem mais muito pouco bem favor porfavor queria quero gostaria preciso precisava saber dizer diga me lhe ha haver existe existem tem ter tens temos tenho posso pode podem poderia poder ser sao e esta estao estou foi vao vai ir fazem faz fazer algum alguma alguns algumas todo toda todos todas qualquer outro outra outros outras tipo tipos coisa marca modelo sobre ate the an is are do does you your i my me we of for to in on at with and or have has can could would like need want it this that there any some what which how when where please tell about sir senhor senhora amigo pois entao agora hoje amanha hora encontro encontrar procuro procurando ver mostrar mostre dar da der vossa vosso favor obrigado obrigada ola bom boa dia tarde noite hello hi hey good morning quanto quantos quantas fica ficam trabalham trabalha aceitam aceita vendem vende compram fornecem fazemos consigo conseguem consegue dizem esses essas nosso nossa numero horas ainda entre difference diferenca funciona serve much many get got us their be been was will if not nao sim yes no pelos pelas num numa ali mesmo bom boas new novo nova novos novas stock disponivel available by so offer sell service people buscar levantar pick up segunda terca quarta quinta sexta feira semana almoco escritorio monday tuesday wednesday thursday friday week voce tudo sera conta comigo`,
  ),
);

/** Words that show a question is about this line of business, even when the exact subject is unknown. */
const DOMAIN =
  /\b(maquin|peca|equipament|escavador|retro|carregador|empilhad|trator|tractor|bulldozer|dumper|grua|gerador|motoniveladora|compactador|manipulador|telescop|motor|hidraul|obra|frota|albimaq|loja|site|catalog|encomend|cotac|domicili|deslocac|on site|empresa|company|turbo|part\b|parts\b|machine|equipment|excavator|loader|forklift|hydraul|engine)/;

/** Parts people ask for by name, whether or not the catalogue has them. */
const PART_NAMES = /\b(correia|rolament|vedant|retentor|valvul|injet|inject|parafus|embraiag|mangueir|sensor|balde|lamina|escova|farol|farois|junta|amortecedor|corrente|dentes?\b|gasket|belts?\b|bearing|bucket|hoses?\b|clutch)/;

/** Everyday names of what the catalogue calls something else. */
const ALIASES: Record<string, string> = { turbo: "turbocompressor", tire: "tyre", freio: "travao" };

/** Places: "entregam em Tete?" is about us; so is "onde fica a loja da Beira?". */
const PLACES = new Set(
  stems("mocambique mozambique maputo matola gaza xai inhambane maxixe sofala beira dondo manga manica chimoio tete moatize zambezia quelimane mocuba nampula nacala cabo delgado pemba niassa lichinga provincia cidade distrito pais country province city sul norte centro"),
);

const T = {
  pt: {
    hello: "Olá! Diga-me o que precisa de saber sobre a Albimaq: peças, aluguer, transporte ou reparação de máquinas.",
    thanks: "De nada. A Albimaq está ao dispor.",
    bye: "Obrigado pelo contacto. Até breve.",
    decline: "Peço desculpa, mas não posso ajudar com esse assunto. Este canal responde apenas a questões sobre a Albimaq e os seus serviços.",
    unknown: (f: AssistantFacts) => `Não tenho essa informação confirmada. A nossa equipa esclarece pelo telefone ${f.phones[0]} ou em /contacto.`,
    hours: (h: string) => `O nosso horário é: ${h}.`,
    address: (a: string) => `Estamos em ${a}.`,
    phone: (p: string) => `Pode ligar para ${p}.`,
    whatsapp: (w: string) => `O nosso WhatsApp é ${w}.`,
    email: (e: string) => `O nosso email é ${e}.`,
    contact: (f: AssistantFacts) => `Fale connosco pelo telefone ${f.phones.join(" ou ")}, pelo WhatsApp ${f.whatsapp} ou pelo email ${f.email}.`,
    priceQuote: "Os preços são dados por cotação. Faça o pedido em /cotacao e a equipa responde por email com o preço e o prazo.",
    priceSite: "O preço de cada peça está na página do produto, em /loja. Para serviços, peça uma cotação em /cotacao.",
    howQuote: "Faça o pedido em /cotacao: escolha o serviço, diga o que precisa, junte fotos se tiver e deixe os seus contactos. A resposta chega por email.",
    howBuy: "Escolha a peça em /loja, adicione ao carrinho e siga os passos até finalizar a compra. Também pode pedir uma cotação em /cotacao.",
    howBuyQuote: "Escolha a peça em /loja e carregue em Pedir Cotação. A equipa responde com o preço e o prazo, e o pagamento combina-se depois de aceitar.",
    rentYes: (m: string) => `Sim, alugamos ${m}, para curta ou longa duração. Peça o preço em /cotacao?tipo=aluguer.`,
    rentNo: (m: string, list: string) => `Não temos ${m} na nossa lista de aluguer. Alugamos ${list}. Se precisar de outra máquina, a equipa confirma em /cotacao?tipo=aluguer.`,
    rentPrice: (list: string) => `O preço do aluguer é dado por cotação. Alugamos ${list}. Diga-nos a máquina e as datas em /cotacao?tipo=aluguer.`,
    rent: (list: string) => `Sim, alugamos máquinas: ${list}. Peça o preço em /cotacao?tipo=aluguer.`,
    transport: (d: string) => `Sim, fazemos transporte de máquinas. ${d} Peça o preço em /cotacao?tipo=transporte.`,
    repair: (d: string) => `Sim, fazemos manutenção e reparação. ${d} Marque ou peça o preço em /cotacao?tipo=manutencao.`,
    broken: (f: AssistantFacts) => `A causa só se confirma com um técnico a ver a máquina. Conte-nos a avaria em /cotacao?tipo=reparacao, com fotos se puder, ou ligue já para ${f.phones[0]}.`,
    services: "A Albimaq vende peças, aluga máquinas, transporta equipamento pesado e faz manutenção e reparação. Veja em /servicos.",
    sellMachines: (f: AssistantFacts) => `No site vendemos peças e alugamos máquinas. Para comprar uma máquina, confirme a disponibilidade com a equipa pelo telefone ${f.phones[0]}.`,
    brandYes: (b: string, slug: string) => `Sim, temos peças para ${b}. Veja-as em /loja?marca=${slug}.`,
    brandNo: (b: string) => `De momento não temos no catálogo peças indicadas para ${b}. Envie o pedido em /cotacao e a equipa confirma se consegue.`,
    brands: (l: string) => `Temos peças para ${l}. Escolha a sua máquina em /marcas.`,
    one: (n: string, sku: string) => `Sim, temos ${n} no catálogo (ref. ${sku}).`,
    many: (l: string) => `Sim, temos no catálogo: ${l}.`,
    fits: (m: string) => `Indicado para ${m}.`,
    notFit: (m: string) => `No catálogo não temos essa peça indicada para ${m}. Envie o número de série da máquina em /cotacao e a equipa confirma.`,
    cost: (p: string) => `Custa ${p}.`,
    byQuote: "O preço é dado por cotação.",
    unavailable: "A disponibilidade tem de ser confirmada com a equipa.",
    seeOne: (slug: string) => `Veja em /produto/${slug}.`,
    seeMany: (slug: string) => `Veja todas em /loja?categoria=${slug}.`,
    category: (c: string, n: number, slug: string) => `Sim, temos ${n} peças na categoria ${c}. Veja em /loja?categoria=${slug}.`,
    noPart: "Não encontrei essa peça no catálogo. Envie-nos a referência ou uma foto em /cotacao e a equipa procura por si.",
    parts: (l: string) => `Vendemos peças novas, recondicionadas e usadas para máquinas pesadas: ${l}. O catálogo está em /loja.`,
    who: (f: AssistantFacts) => `Sou o assistente automático do site da Albimaq. Para falar com uma pessoa da equipa, ligue para ${f.phones[0]}.`,
    track: "Para ver as suas cotações e encomendas, entre na sua conta em /entrar. Por segurança, não consigo consultar pedidos aqui.",
    account: "Entre ou crie a sua conta em /entrar. Se esqueceu a palavra-passe, pode criar outra em /recuperar-senha.",
    jobs: (f: AssistantFacts) => `Não temos vagas publicadas no site. Pode enviar a sua candidatura para ${f.email}.`,
    privacy: "Explicamos como tratamos os seus dados em /politica-privacidade.",
    terms: "As condições de venda e serviço estão em /termos-condicoes.",
    delivery: "Entregamos em todas as províncias de Moçambique. O prazo é confirmado na cotação.",
    warranty: "A garantia de cada peça está indicada na página do produto. Os detalhes estão em /termos-condicoes.",
    returns: "As condições de troca e devolução estão em /termos-condicoes.",
    payment: "As formas de pagamento são confirmadas pela equipa na cotação.",
    entry: (title: string, text: string, href: string) => `${title}: ${text} Veja em ${href}.`,
    entries: (list: string, href: string) => `Temos: ${list}. Veja em ${href}.`,
    askRepair: "Marque ou peça o preço em /cotacao?tipo=manutencao.",
    and: " e ",
  },
  en: {
    hello: "Hello! Tell me what you need to know about Albimaq: parts, machine rental, transport or repair.",
    thanks: "You are welcome. Albimaq is at your service.",
    bye: "Thank you for contacting us. See you soon.",
    decline: "I am sorry, but I cannot help with that subject. This channel only answers questions about Albimaq and its services.",
    unknown: (f: AssistantFacts) => `I do not have that information confirmed. Our team can help on ${f.phones[0]} or at /contacto.`,
    hours: (h: string) => `Our opening hours are: ${h}.`,
    address: (a: string) => `We are at ${a}.`,
    phone: (p: string) => `You can call ${p}.`,
    whatsapp: (w: string) => `Our WhatsApp is ${w}.`,
    email: (e: string) => `Our email is ${e}.`,
    contact: (f: AssistantFacts) => `Contact us by phone on ${f.phones.join(" or ")}, on WhatsApp ${f.whatsapp} or by email at ${f.email}.`,
    priceQuote: "Prices are given by quotation. Send your request at /cotacao and the team replies by email with the price and delivery time.",
    priceSite: "The price of each part is on its product page, at /loja. For services, request a quote at /cotacao.",
    howQuote: "Send your request at /cotacao: choose the service, say what you need, add photos if you have them and leave your contacts. The answer comes by email.",
    howBuy: "Choose the part at /loja, add it to the cart and follow the steps to check out. You can also request a quote at /cotacao.",
    howBuyQuote: "Choose the part at /loja and press Request a Quote. The team replies with the price and delivery time, and payment is arranged after you accept.",
    rentYes: (m: string) => `Yes, we rent ${m}, for short or long term. Ask for the price at /cotacao?tipo=aluguer.`,
    rentNo: (m: string, list: string) => `We do not have ${m} on our rental list. We rent ${list}. If you need another machine, the team can confirm at /cotacao?tipo=aluguer.`,
    rentPrice: (list: string) => `The rental price is given by quotation. We rent ${list}. Tell us the machine and the dates at /cotacao?tipo=aluguer.`,
    rent: (list: string) => `Yes, we rent machines: ${list}. Ask for the price at /cotacao?tipo=aluguer.`,
    transport: (d: string) => `Yes, we transport machines. ${d} Ask for the price at /cotacao?tipo=transporte.`,
    repair: (d: string) => `Yes, we do maintenance and repair. ${d} Book or ask for the price at /cotacao?tipo=manutencao.`,
    broken: (f: AssistantFacts) => `The cause can only be confirmed by a technician looking at the machine. Tell us about the fault at /cotacao?tipo=reparacao, with photos if you can, or call ${f.phones[0]} now.`,
    services: "Albimaq sells parts, rents machines, transports heavy equipment and does maintenance and repair. See /servicos.",
    sellMachines: (f: AssistantFacts) => `On the site we sell parts and rent machines. To buy a machine, please confirm availability with the team on ${f.phones[0]}.`,
    brandYes: (b: string, slug: string) => `Yes, we have parts for ${b}. See them at /loja?marca=${slug}.`,
    brandNo: (b: string) => `At the moment our catalogue has no parts listed for ${b}. Send your request at /cotacao and the team will check.`,
    brands: (l: string) => `We have parts for ${l}. Choose your machine at /marcas.`,
    one: (n: string, sku: string) => `Yes, we have ${n} in the catalogue (ref. ${sku}).`,
    many: (l: string) => `Yes, we have in the catalogue: ${l}.`,
    fits: (m: string) => `Listed for ${m}.`,
    notFit: (m: string) => `Our catalogue does not list that part for ${m}. Send the machine serial number at /cotacao and the team will check.`,
    cost: (p: string) => `It costs ${p}.`,
    byQuote: "The price is given by quotation.",
    unavailable: "Availability has to be confirmed with the team.",
    seeOne: (slug: string) => `See /produto/${slug}.`,
    seeMany: (slug: string) => `See them all at /loja?categoria=${slug}.`,
    category: (c: string, n: number, slug: string) => `Yes, we have ${n} parts in the category ${c}. See /loja?categoria=${slug}.`,
    noPart: "I did not find that part in the catalogue. Send us the reference or a photo at /cotacao and the team will look for it.",
    parts: (l: string) => `We sell new, reconditioned and used parts for heavy machinery: ${l}. The catalogue is at /loja.`,
    who: (f: AssistantFacts) => `I am the automatic assistant of the Albimaq site. To talk to someone in the team, call ${f.phones[0]}.`,
    track: "To see your quotes and orders, sign in at /entrar. For security, I cannot look up requests here.",
    account: "Sign in or create your account at /entrar. If you forgot your password, you can set a new one at /recuperar-senha.",
    jobs: (f: AssistantFacts) => `We have no vacancies published on the site. You can send your application to ${f.email}.`,
    privacy: "We explain how we handle your data at /politica-privacidade.",
    terms: "The terms of sale and service are at /termos-condicoes.",
    delivery: "We deliver to every province of Mozambique. The delivery time is confirmed in the quote.",
    warranty: "The warranty of each part is shown on its product page. Details are at /termos-condicoes.",
    returns: "The exchange and return terms are at /termos-condicoes.",
    payment: "The payment methods are confirmed by the team in the quote.",
    entry: (title: string, text: string, href: string) => `${title}: ${text} See ${href}.`,
    entries: (list: string, href: string) => `We have: ${list}. See ${href}.`,
    askRepair: "Book or ask for the price at /cotacao?tipo=manutencao.",
    and: " and ",
  },
};

/** What each subject sounds like, in both languages, over the plain text of the question. */
const ASKS = {
  hours: /\b(horario|abert|abre|abrem|abrir|fecha|fecham|encerra|funcionam|horas?\b|expediente|atendimento|atendem|funcionamento|schedule|trabalham (a|ao|aos|as|de|ate|no|nos|em)\b|opening|open|close[sd]?|hours|domingo|sabado|feriado|sunday|saturday|fim de semana|weekend)/,
  address: /\b(morada|endereco|localiza|situad|onde (fica|ficam|estao|esta|e|sao)|como chego|visitar|(buscar|levantar|recolher) .*(peca|encomenda|loja)|pick up|address|located|location|where (are|is))\b/,
  whatsapp: /\b(whats ?app|wats ?ap|zap)\b/,
  email: /\b(e ?mail|correio)\b/,
  phone: /\b(telefon|telemovel|celular|contact|ligar|ligo|vosso numero|numero de (tel|contact)|phone|call|(falar|speak|talk) (com|to|with) (uma? |a |o |algu|some)?(pessoa|alguem|humano|equipa|tecnico|vendedor|someone|person|human|team|voces|vcs)?)/,
  price: /\b(prec(o|os|ario)\b|cust|quanto (e|fica|sai|esta|cobram)|valor|orcament|tarifa|price|cost|how much|cobram)/,
  quote: /\b(cotac|cotar|quote|quotation|orcament)/,
  buy: /\b(comprar|compro|compra|encomendar|buy|purchase|order a)\b/,
  sell: /\b(vend|sell|sale)/,
  payment: /\b(pagar|pago|pagament|m ?pesa|e ?mola|transferencia banc|cartao|cartoes|prestac|numerario|dinheiro|pay|payment|cash|credit card)/,
  delivery: /\b(entreg|envi(o|am|os)\b|prazo|quanto tempo|demora|deliver|ship)/,
  warranty: /\b(garanti|warrant|guarantee)/,
  returns: /\b(devol|reembols|refund|return|exchange|troc\w* (a |uma |de |as )?(peca|produt|artig|compra))/,
  compat: /\b(compativ|compatib|serve n|serve p|encaixa|fits?\b|compatible)/,
  wholesale: /\b(por grosso|grossist|atacado|frotas?|descont|revend|wholesale|fleet|bulk|discount)/,
  rent: /\b(alug|arrend|rent|hire|lease)/,
  transport: /\b(transport|rebo(que|car)|porta maquinas|mover (a |uma |as )?maquin|low ?bed|haul)/,
  repair: /\b((troc|mud)\w* (de |do |da |o |a |os |as )*(oleo|filtro|pneu|pastilha|correia|trava)|oil change|repar|manutenc|consert|arranj|oficina|mecanic|assistencia tecnica|revis(ao|oes)|diagnos|repair|mainten|servicing|workshop|mechanic|fix)/,
  broken: /\b(avari|estrag|nao (arranca|liga|funciona|trabalha|pega|anda|levanta)|parou|parad[ao]|problema|defeito|problem|fault|a perder oleo|fug[ae]|aquec|sobreaquec|fumo|barulho|broke|won t start|not (start|work)|leak|overheat|smoke|noise)/,
  services: /\b(servicos?|o que (fazem|vendem|oferecem)|que (trabalhos|servicos)|services?|what do you (do|offer|sell))\b/,
  who: /\b(quem es( tu)?$|es (um|uma) (robo|maquina|pessoa|humano|bot)|robot|chatbot|inteligencia artificial|are you (a|an) (robot|bot|human|person|ai))/,
  about: /\b(quem (sao|e) (voces|a? ?albimaq|a empresa|a vossa)|(sobre|historia) (a|da|de)? ?(albimaq|empresa)|o que e a (albimaq|empresa)|ha quantos anos|who are you|about (the company|albimaq|you))/,
  track: /\b((minha|meu|my) (encomenda|cotacao|pedido|compra|order|quote|request)|rastrear|estado d[ao] (encomenda|cotacao|pedido)|track)/,
  account: /\b(minha conta|criar conta|registar|registo|palavra passe|password|senha|login|iniciar sessao|entrar na conta|account|sign (in|up))/,
  jobs: /\b(emprego|vagas?|recrut|estagi|curricul|candidatura|trabalhar (na|convosco|com voces|ai)|jobs?|vacanc|hiring|career)/,
  privacy: /\b(privacidade|dados pessoais|privacy|personal data)/,
  terms: /\b(termos|condicoes (de venda|gerais)|terms)/,
  billing: /\b(factura|fatura|iva|recibo|invoice|vat|seguros?|insurance|alvara|nuit)\b/,
  brands: /\b(que marcas|quais (as |sao as )?marcas|marcas (trabalham|tem|vendem)|which brands|what brands)/,
  used: /\b(usad[ao]s?|recondicionad[ao]s?|segunda mao|reconditioned|used|second hand)\b/,
  parts: /\b(pecas?|sobressalent|spare|parts?|catalog\w*)\b/,
  thanks: /\b(obrigad[ao]|thanks?|thank you|valeu)\b/,
  bye: /\b(adeus|tchau|ate (logo|breve|amanha)|bye|goodbye)\b/,
  hello: /^(ola|oi|bom dia|boa tarde|boa noite|hello|hi|hey|good (morning|afternoon|evening)|saudac|viva|como esta)/,
} satisfies Record<string, RegExp>;
type Ask = keyof typeof ASKS;

const CAPACITY = /\b(capacidad|tonelad|quanto (pesa|levanta|suporta|aguenta|carrega)|suport|aguent|peso\b|altura|caracteristic|especificac|capacity|tons?\b|tonnes?|weigh|lift|specs|specification)/;

/** Subjects that also exist outside the company ("quanto custa um bilhete?"): alone, they are not enough. */
const WEAK = new Set<Ask>(["price", "phone", "email", "address", "buy", "sell", "used", "compat", "terms", "broken", "parts"]);

/** Machines people ask to rent, move or buy, with the words that name them. */
const MACHINES: { pt: string; en: string; match: RegExp }[] = [
  { pt: "empilhadores", en: "forklifts", match: /\b(empilhad|forklift)/ },
  { pt: "mini-carregadoras", en: "skid steer loaders", match: /\b(mini ?carregad|minicarregad|bobcats?\b|skid)/ },
  { pt: "retroescavadoras", en: "backhoe loaders", match: /\b(retro|backhoe)/ },
  { pt: "pás carregadoras", en: "wheel loaders", match: /\b(pas? carregad|carregadoras?|wheel loader)/ },
  { pt: "manipuladores telescópicos", en: "telehandlers", match: /\b(manipulador|telescop|telehandler|manitou)/ },
  { pt: "escavadoras", en: "excavators", match: /\b(escavador|excavator|giratoria)/ },
  { pt: "gruas", en: "cranes", match: /\b(gruas?|guindaste|cranes?)\b/ },
  { pt: "bulldozers", en: "bulldozers", match: /\b(bulldozer|buldozer|dozer)/ },
  { pt: "motoniveladoras", en: "motor graders", match: /\b(motoniveladora|niveladora|grader)/ },
  { pt: "tratores", en: "tractors", match: /\b(tratore?s?|tractore?s?|tractors?)\b/ },
  { pt: "geradores", en: "generators", match: /\b(gerador|generator)/ },
  { pt: "compactadores", en: "compactors", match: /\b(compactador|cilindros? de compactac|compactor|roller)/ },
  { pt: "camiões", en: "trucks", match: /\b(camia?o|camioes|caminha|basculante|dumper|trucks?)\b/ },
];

/** One letter wrong, missing, extra or swapped. */
export function almost(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

const SPELLING = `horario morada endereco localizacao telefone contacto email whatsapp preco custa orcamento cotacao comprar vendem pagamento pagar transferencia entregam entrega garantia devolver devolucao compativel desconto alugam alugar aluguer transporte transportam reparam reparar reparacao manutencao oficina avaria servicos encomenda emprego empilhador escavadora retroescavadora carregadora manipulador maquina maquinas pecas usadas recondicionadas`.split(" ");

const ENGLISH = /\b(the|you|your|do you|do|does|is|are|have|how|what|where|when|which|can|rent|price|parts|hello|hi|please|need|deliver|open|thanks|sell|buy|much|for)\b/g;
const PORTUGUESE = /\b(o|os|do|da|dos|das|no|na|um|uma|de|para|tem|voces|quanto|onde|como|qual|quais|que|peca|pecas|ola|bom|boa|fazem|alugam|vendem|preciso|queria|quero|nao|sim|em|e)\b/g;

function questionLang(text: string, fallback: Lang): Lang {
  const en = text.match(ENGLISH)?.length ?? 0;
  const pt = text.match(PORTUGUESE)?.length ?? 0;
  return en === pt ? fallback : en > pt ? "en" : "pt";
}

const join = (list: string[], and: string) => (list.length < 2 ? (list[0] ?? "") : list.slice(0, -1).join(", ") + and + list[list.length - 1]);
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
const alnum = (s: string) => plain(s).replace(/ /g, "");

type Subject = { products: AssistantProduct[]; hits: Set<string>; exact: boolean; /** One part matches the question, rather than several matching a word each. */ named: boolean };

/** Parts the question names, best first: by reference, or by the words of their names. */
function findProducts(tokens: string[], raw: string[], f: AssistantFacts, en: (s: string) => string): Subject {
  const refs = new Set(raw.flatMap((_, i) => [1, 2, 3, 4].map((n) => raw.slice(i, i + n).join(""))));
  const byRef = f.products.filter((p) => [p.sku, ...p.oem].some((r) => alnum(r).length > 3 && refs.has(alnum(r))));
  if (byRef.length > 0) return { products: byRef, hits: new Set(tokens), exact: true, named: true };

  const index = f.products.map((p) => ({ p, pt: stems(p.name), en: stems(en(p.name)) }));
  const has = (e: (typeof index)[number], t: string) => e.pt.includes(t) || e.en.includes(t);
  const known = [...new Set(tokens)].filter((t) => t.length > 1 && index.some((e) => has(e, t)));
  if (known.length === 0) return { products: [], hits: new Set(), exact: false, named: false };

  const scored = index
    .map((e) => ({
      p: e.p,
      // The more words of the question a name has the better; the thing itself ("filtro") counts more than its detail ("motor").
      score: known.reduce((n, t) => n + (has(e, t) ? (e.pt[0] === t || e.en[e.en.length - 1] === t ? 2.5 : 1) : 0), 0),
    }))
    .sort((a, b) => b.score - a.score);
  const top = scored[0].score;
  return { products: scored.filter((s) => s.score === top).map((s) => s.p), hits: new Set(known), exact: false, named: top >= 2.5 || top >= known.length };
}

function findMachine(raw: string[], f: AssistantFacts) {
  const grams = new Set(raw.flatMap((_, i) => [1, 2, 3].map((n) => raw.slice(i, i + n).join(""))));
  for (const brand of f.brands) {
    const model = brand.models.find((m) => /\d/.test(m.name) && alnum(m.name).length > 2 && grams.has(alnum(m.name)));
    if (model) return { brand, model };
  }
  const brand = f.brands.find((b) => {
    const [first, second] = words(b.name);
    if (first === "case") return raw.some((w, i) => w === "case" && raw[i - 1] !== "in");
    if (first === "john" || first === "new") return raw.some((w, i) => w === first && raw[i + 1] === second);
    return raw.includes(first) || (first === "caterpillar" && raw.some((w) => w === "cat" || almost(w, first)));
  });
  return brand ? { brand, model: undefined } : null;
}

/** The FAQ entry on a subject, so that what the admin writes there is what the assistant says. */
const faqAbout = (f: AssistantFacts, about: RegExp) => f.faq.find((i) => about.test(plain(i.question)));

/** The FAQ entry whose question looks most like this one. */
function similarFaq(tokens: string[], f: AssistantFacts, en: (s: string) => string) {
  const asked = [...new Set(tokens)];
  if (asked.length < 2) return null;
  let best: { item: AssistantFacts["faq"][number]; score: number } | null = null;
  for (const item of f.faq) {
    for (const q of [item.question, en(item.question)]) {
      const words = new Set(stems(q).filter((w) => !STOP.has(w)));
      const shared = asked.filter((t) => words.has(t)).length;
      const score = shared / Math.max(asked.length, Math.min(words.size, 4));
      if (shared >= 2 && score >= 0.6 && score > (best?.score ?? 0)) best = { item, score };
    }
  }
  return best?.item ?? null;
}

/** The same word, or two of the same family ("soldar" and "soldadura"). */
const akin = (a: string, b: string) => a === b || (a.length > 4 && b.length > 4 && a.slice(0, 5) === b.slice(0, 5));

/**
 * What the site has written about these words: a word of a title is enough;
 * in the running text most of them have to be there. Best ones first.
 */
function lookUp(asked: string[], f: AssistantFacts, en: (s: string) => string, kinds?: AssistantEntry["kind"][]) {
  const list = [...new Set(asked)].filter((w) => w.length > 2);
  if (list.length === 0) return [];
  const scored = f.knowledge
    .filter((e) => !kinds || kinds.includes(e.kind))
    .map((e) => {
      const title = [...stems(e.title), ...stems(en(e.title))].filter((w) => !STOP.has(w));
      const text = [e.answer, ...e.more].flatMap((s) => [...stems(s), ...stems(en(s))]);
      const inTitle = list.filter((w) => title.some((x) => akin(w, x))).length;
      const inText = list.filter((w) => !title.some((x) => akin(w, x)) && text.some((x) => akin(w, x))).length;
      const enough = inTitle > 0 || inText / list.length >= 0.6;
      return { e, score: enough ? inTitle * 3 + inText : 0 };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);
  return scored.filter((s) => s.score === scored[0].score).map((s) => s.e);
}

/** Fixes one-letter typing mistakes in the words that matter: subjects, parts and brands. */
function correct(list: string[], f: AssistantFacts) {
  const names = [...f.products.map((p) => p.name), ...f.brands.map((b) => b.name)].flatMap(words).filter((w) => w.length > 5 && !/\d/.test(w));
  const known = [...new Set([...SPELLING, ...names])];
  const exact = new Set([...known, ...known.map(stem)]);
  return list.map((w) => {
    const base = stem(w);
    if (w.length < 5 || /\d/.test(w) || exact.has(w) || exact.has(base) || STOP.has(base) || Object.values(ASKS).some((a) => a.test(w)) || DOMAIN.test(w)) return w;
    return known.find((k) => k.length > 4 && (almost(w, k) || almost(base, stem(k))) && (k[0] === w[0] || k === "h" + w)) ?? w;
  });
}

/** Answers one question; null when nothing in it was recognised. */
function reply(question: string, f: AssistantFacts, siteLang: Lang): string | null {
  const raw = correct(words(question).map((w) => ALIASES[stem(w)] ?? w), f);
  const text = raw.join(" ");
  if (!text) return null;
  const lang = questionLang(text, siteLang);
  const t = T[lang];
  const enTr = makeTranslate(EN);
  const en = (s: string) => enTr(s);
  const tr = lang === "en" ? en : (s: string) => s;

  const is = Object.fromEntries((Object.keys(ASKS) as Ask[]).map((k) => [k, ASKS[k].test(text)])) as Record<Ask, boolean>;
  const asks = (Object.keys(ASKS) as Ask[]).filter((k) => is[k]);
  const machine = findMachine(raw, f);
  const kinds = MACHINES.filter((m) => m.match.test(text)).filter((m, _, all) => !(m.pt === "pás carregadoras" && all.some((o) => o.pt === "mini-carregadoras" || o.pt === "retroescavadoras")));

  const category = f.categories.find((c) => {
    const names = [...stems(c.name), ...stems(en(c.name))].filter((w) => w.length > 3 && !STOP.has(w) && !/^(sistem|system|acessori|rolament|trem)/.test(w));
    return raw.map(stem).some((w) => names.includes(w));
  });

  // What is left after the small words, places and the words of the subjects themselves.
  const machineWords = machine ? [...words(machine.brand.name), "cat", ...words(machine.model?.name ?? ""), alnum(machine.model?.name ?? "")] : [];
  const content = raw.map(stem).filter((w) => w.length > 1 && !STOP.has(w) && !machineWords.map(stem).includes(w));
  // The questions' own words ("quanto custa", "número de telefone") are not a subject by themselves.
  const rest = new Set(stems(asks.reduce((left, k) => left.replace(new RegExp(ASKS[k].source + "\\w*", "g"), " "), text)));
  const things = content.filter((w) => !PLACES.has(w));
  const found = findProducts(things.filter((w) => !/^(maquin|equipament|peca|part)/.test(w)), raw, f, en);
  const isMachineWord = (w: string) => MACHINES.some((m) => m.match.test(w)) || DOMAIN.test(w) || PART_NAMES.test(w);
  const categoryWords = category ? [...stems(category.name), ...stems(en(category.name))] : [];
  const strangers = things.filter((w) => rest.has(w) && !found.hits.has(w) && !isMachineWord(w) && !categoryWords.includes(w) && !/^\d+$/.test(w));
  const domain = DOMAIN.test(text) || PART_NAMES.test(text) || kinds.length > 0 || machine !== null || category !== undefined || found.exact;

  const faq = (about: RegExp, fallback: string) => {
    const item = faqAbout(f, about);
    return item ? tr(item.answer) : fallback;
  };
  const price = () => (f.quoteOnly ? t.priceQuote : t.priceSite);

  const similar = similarFaq(content, f, en);

  // Whatever else the site has written about the words of the question.
  const named = (e: AssistantEntry) => (e.capacity && !plain(tr(e.title)).includes(plain(tr(e.capacity))) ? `${tr(e.title)} (${tr(e.capacity).toLowerCase()})` : tr(e.title));
  const written = (asked: string[], only?: AssistantEntry["kind"][]) => {
    const list = lookUp(asked, f, en, only);
    if (list.length === 0) return null;
    if (list.length > 1 && list.every((e) => e.kind === list[0].kind && e.kind !== "pagina")) return t.entries(join(list.slice(0, 6).map(named), t.and), list[0].href);
    return t.entry(named(list[0]), tr(list[0].answer), list[0].href);
  };
  const known = () => written(strangers.length > 0 ? strangers : things.filter((w) => rest.has(w)));

  // An outside subject dressed in our words ("horário do comboio", "preço do iPhone").
  const strong = asks.some((k) => !WEAK.has(k) && !["hello", "thanks", "bye"].includes(k));
  if (!strong && !domain && found.hits.size === 0 && (strangers.length > 0 || raw.some((w) => /^\d+$/.test(w)))) return similar ? tr(similar.answer) : known();

  // --- Requests about the customer's own account and other fixed pages
  if (is.who) return t.who(f);
  if (is.track) return t.track;
  if (is.account) return t.account;
  if (is.jobs) return t.jobs(f);
  if (is.privacy) return t.privacy;

  // --- Services
  const service = (key: "aluguer" | "transporte" | "manutencao") => f.services.find((s) => s.key === key);
  // "Quanto levanta a Manitou?", "qual é a capacidade do camião?"
  if (CAPACITY.test(text)) {
    const about = written(things.filter((w) => !CAPACITY.test(w)), ["maquina", "transporte"]);
    if (about) return about;
  }
  if (is.rent) {
    const details = service("aluguer")?.details ?? [];
    const list = join(details.map((d) => lower(tr(d))), t.and);
    const listed = kinds.filter((k) => details.some((d) => k.match.test(plain(d))));
    if (listed.length > 0) return t.rentYes(join(listed.map((k) => k[lang]), t.and));
    const one = kinds.length === 0 ? written(strangers, ["maquina"]) : null;
    if (one) return one;
    if (kinds.length > 0) return t.rentNo(join(kinds.map((k) => k[lang]), t.and), list);
    if (strangers.length > 0 && !domain) return null;
    return is.price ? t.rentPrice(list) : t.rent(list);
  }
  if (is.transport && !(strangers.length > 0 && !domain)) return t.transport(tr(service("transporte")?.description ?? ""));
  if (is.broken && (domain || found.products.length > 0 || strangers.length === 0)) return t.broken(f);
  // "Correia do alternador": the alternator is in the catalogue, the belt is not.
  const otherPart = things.some((w) => PART_NAMES.test(w)) && ![...found.hits].some((w) => PART_NAMES.test(w));
  const askedPart = found.products.length > 0 && (found.exact || !otherPart) && (found.exact || !is.repair) && (found.exact || (found.named && (found.hits.has(things[0]) || strangers.length === 0)));
  if (is.repair && !askedPart && kinds.length === 0) {
    const trade = lookUp(things.filter((w) => !/^(repar|manut|maquin)/.test(w)), f, en, ["oficina"]);
    if (trade.length === 1) return `${t.entry(tr(trade[0].title), tr(trade[0].answer), trade[0].href)} ${t.askRepair}`;
  }
  if (is.repair && !askedPart && !(strangers.length > 0 && !domain && kinds.length === 0)) return t.repair(tr(service("manutencao")?.description ?? ""));

  // --- Conditions, answered with the FAQ
  const rules: string[] = [];
  if (is.returns) rules.push(faq(/devolver|trocar|troca|devoluc/, t.returns));
  else if (is.warranty) rules.push(faq(/garantia/, t.warranty));
  if (is.delivery) rules.push(faq(/entrega/, t.delivery));
  if (is.payment) rules.push(faq(/pagamento|pagar/, t.payment));
  if (is.wholesale) rules.push(faq(/grosso|frota/, t.unknown(f)));

  // --- Parts and machines
  if (askedPart) {
    let list = found.products;
    const parts: string[] = [];
    if (machine) {
      const ids = machine.model ? [machine.model.id] : machine.brand.models.map((m) => m.id);
      const fitting = list.filter((p) => p.models.some((m) => ids.includes(m)));
      const name = [machine.brand.name, machine.model?.name].filter(Boolean).join(" ");
      if (fitting.length === 0) return t.notFit(name);
      list = fitting;
      parts.push(t.fits(name));
    }
    if (list.length === 1) {
      const p = list[0];
      parts.unshift(t.one(tr(p.name), p.sku));
      if (!p.available) parts.push(t.unavailable);
      parts.push(p.price ? t.cost(p.price) : t.byQuote, t.seeOne(p.slug));
    } else {
      parts.unshift(t.many(join(list.slice(0, 4).map((p) => tr(p.name)), t.and)));
      const slugs = [...new Set(list.map((p) => f.categories.find((c) => c.name === p.category)?.slug))];
      parts.push(slugs.length === 1 && slugs[0] ? t.seeMany(slugs[0]) : lang === "en" ? "The catalogue is at /loja." : "O catálogo está em /loja.");
      if (is.price) parts.push(f.quoteOnly ? t.byQuote : t.priceSite);
    }
    return [...parts, ...rules].join(" ");
  }
  if (category && rules.length === 0 && strangers.length === 0) {
    const n = f.products.filter((p) => p.category === category.name).length;
    if (n > 0) return t.category(tr(category.name), n, category.slug);
  }
  if (is.billing) return t.unknown(f);
  if (rules.length > 0) return rules.slice(0, 2).join("\n\n");
  if (machine) {
    const { brand, model } = machine;
    const ids = model ? [model.id] : brand.models.map((m) => m.id);
    const name = model ? `${brand.name} ${model.name}` : brand.name;
    const any = f.products.some((p) => p.models.some((m) => ids.includes(m)));
    return any ? t.brandYes(name, model ? `${brand.slug}&modelo=${model.id}` : brand.slug) : t.brandNo(name);
  }
  if (is.brands) return t.brands(join(f.brands.map((b) => b.name), t.and));
  if (is.compat) return faq(/compativ/, t.unknown(f));
  if (is.used) return faq(/novas|usadas|recondicion/, t.parts(join(f.categories.slice(0, 5).map((c) => tr(c.name).toLowerCase()), ", ")));

  // --- The company
  const facts: string[] = [];
  if (is.hours) facts.push(t.hours(tr(f.hours)));
  if (is.address) facts.push(t.address(f.address));
  if (is.whatsapp) facts.push(t.whatsapp(f.whatsapp));
  if (is.email) facts.push(t.email(f.email));
  if (is.phone && facts.length === 0) facts.push(/telefon|telemovel|celular|numero|phone|ligar|call/.test(text) ? t.phone(f.phones.join(lang === "en" ? " or " : " ou ")) : t.contact(f));
  if (facts.length > 0) return facts.join(" ");
  if (is.about) return tr(f.about);

  // --- Buying
  if ((is.sell || is.buy) && !is.parts && (kinds.length > 0 || /\b(maquin|machine)/.test(text))) return t.sellMachines(f);
  if (is.quote && /\b(como|how|pedir|pec|fazer|request|get)/.test(text)) return t.howQuote;
  if (is.price && strangers.length > 0 && !domain) return known();
  if (is.price || is.quote) return price();
  if (is.buy) return strangers.length > 0 ? t.noPart : f.quoteOnly ? t.howBuyQuote : t.howBuy;
  if (similar) return tr(similar.answer);
  if (is.terms) return t.terms;
  if (/\bcatalog/.test(text)) return t.parts(join(f.categories.slice(0, 6).map((c) => tr(c.name).toLowerCase()), ", "));
  if (!is.parts && strangers.length > 0) {
    const about = known();
    if (about) return about;
  }
  const wants = is.parts || is.sell || /\b(tem|tens|ha|preciso|quero|procuro|have|need|want|looking)\b/.test(text) || raw.length <= 3;
  if (wants && (PART_NAMES.test(text) || (strangers.length > 0 && (is.parts || domain || found.hits.size > 0)))) return t.noPart;
  if (is.parts || (is.sell && strangers.length === 0)) return t.parts(join(f.categories.slice(0, 6).map((c) => tr(c.name).toLowerCase()), ", "));
  if (is.services) return t.services;
  if (domain) return kinds.length > 0 && strangers.length === 0 ? t.services : t.unknown(f);

  if (is.thanks) return t.thanks;
  if (is.bye) return t.bye;
  if (is.hello && strangers.length === 0) return t.hello;
  return known();
}

/** Answer to the last question. A short follow-up ("e o preço?") is read together with the question before it. */
export function answerQuestion(questions: string[], f: AssistantFacts, lang: Lang): string {
  return answerFor(questions, f, lang).replaceAll("{empresa}", f.company).replaceAll("{email}", f.email);
}

function answerFor(questions: string[], f: AssistantFacts, lang: Lang): string {
  const last = questions[questions.length - 1] ?? "";
  const before = questions[questions.length - 2];
  const followUp = before && (/^(e|and|mas|but)\b/.test(plain(last)) || words(last).length <= 3) && !ASKS.hello.test(plain(last)) && !ASKS.thanks.test(plain(last));
  if (followUp) {
    // "Alugam empilhadores?" … "E escavadoras?"
    const alone = plain(last);
    if (ASKS.rent.test(plain(before)) && MACHINES.some((m) => m.match.test(alone)) && !Object.values(ASKS).some((a) => a.test(alone))) {
      return reply(`${questionLang(plain(before), lang) === "en" ? "do you rent" : "alugam"} ${last}`, f, lang) ?? T[lang].decline;
    }
    const together = reply(`${last} ${before}`, f, lang);
    if (together && (ASKS.price.test(plain(last)) || together !== reply(before, f, lang))) return together;
  }
  return reply(last, f, lang) ?? T[questionLang(plain(last), lang)].decline;
}
