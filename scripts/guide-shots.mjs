/**
 * Where each step of the guide is on the screen: one entry per picture, named
 * chapter-task-number, with one target per step of src/lib/admin-guide.ts.
 *
 * Targets: "menu:Produtos" (item of the menu), "btn:Editar" (what a button or link
 * says), "name:sku" (field), "label:Assunto" (field by its label), "title:Eliminar"
 * (title or aria-label), "h2:Sobre Nós", or any CSS selector. "#2" takes the second one.
 * [target, "top" | "right" | "left"] says where the number goes.
 * before: [action, target, value]; actions: click, go (follow a link), fill, hide.
 */
const menu = (label, href, ...marks) => ({ page: href, h: 560, mark: [`menu:${label}`, ...marks] });
const click = (t) => ["click", t];
const fill = (t, v) => ["fill", t, v];

export const SHOTS = {
  "entrar-entrar-1": { page: "/", guest: true, h: 420, before: [["hide", '[role="region"], [role="dialog"], .fixed']], mark: ['header a[href^="/entrar"]'] },
  "entrar-entrar-2": { page: "/entrar", guest: true, h: 760, before: [["hide", ".fixed"], fill("name:email", "nome@albimaq.co.mz"), fill("name:password", "palavra-passe")], mark: ["name:email", "name:password", "main form button[type=submit]"] },
  "entrar-conhecer-1": { page: "/admin", h: 780, keep: "menu", mark: [["aside nav", "top"], ["aside nav a span.rounded-full", "left"], ["main > div > .grid", "top"], "aside > div:last-child a"] },
  "entrar-listas-1": { page: "/admin/produtos", w: 1240, h: 560, mark: ["name:q", ["thead a", "top"], ["btn:Editar", "top"], ["title:Eliminar", "top"]] },
  "entrar-sair-1": { page: "/admin", h: 420, before: [click("header button")], mark: ["header button", "btn:Terminar sessão"] },

  "fotos-uma-1": { page: "/admin/categorias", h: 560, mark: [["btn:Editar", "left"]] },
  "fotos-uma-2": { page: "/admin/categorias", before: [click("btn:Editar")], mark: [["main form label:has(input[type=file])", "top"], "btn:Guardar"] },
  "fotos-varias-1": { page: "/admin/galeria", w: 1280, h: 560, mark: [["btn:Editar#2", "left"]] },
  "fotos-varias-2": { page: "/admin/galeria", h: 1100, before: [click("btn:Editar#2")], mark: [["title:Mover foto 1 para a frente", "top"], ["title:Retirar foto 2", "top"], "label:Escolher fotos", "btn:Guardar"] },

  "produtos-criar-1": menu("Produtos", "/admin/produtos", "btn:Novo Produto"),
  "produtos-criar-2": {
    page: "/admin/produtos/novo", h: 960,
    before: [fill("name:sku", "ALB-HD-1100"), fill("name:name", "Bomba Hidráulica de Pistões"), ["choose", "name:categoryId", "Sistema Hidráulico"], fill("name:shortDescription", "Bomba de pistões para escavadoras."), fill("name:description", "Bomba hidráulica de pistões, pronta a montar. Inclui juntas."), fill("name:price", "45000"), fill("name:stockQuantity", "3")],
    mark: ["name:sku", "name:name", "name:categoryId", "name:shortDescription", ["name:description", "left"], "name:price", "name:stockQuantity", "name:condition"],
  },
  "produtos-criar-3": { page: "/admin/produtos/novo", h: 1180, w: 1240, mark: [["name:isActive", "left"], "label:Carregar várias fotos", ["name:machineModelIds[]", "left"], "btn:Criar Produto"] },
  "produtos-mudar-1": { page: "/admin/produtos?q=joystick", w: 1240, h: 560, mark: ["menu:Produtos", "name:q", ["btn:Editar", "top"]] },
  "produtos-mudar-2": { page: "/admin/produtos?q=joystick", h: 760, before: [["go", "btn:Editar"]], mark: ["name:price", ["name:quoteOnly", "left"]] },
  "produtos-mudar-3": { page: "/admin/produtos?q=joystick", h: 620, before: [["go", "btn:Editar"]], mark: ["btn:Guardar Alterações"] },
  "produtos-esconder-1": { page: "/admin/produtos?q=filtro", w: 1240, h: 560, mark: ["menu:Produtos", ["title:Desativar", "top"], ["title:Eliminar", "top"]] },

  "categorias-criar-1": menu("Categorias", "/admin/categorias", "btn:Nova Categoria"),
  "categorias-criar-2": { page: "/admin/categorias", before: [click("btn:Nova Categoria"), fill("name:name", "Mangueiras")], mark: ["name:name", ["main form label:has(input[type=file])", "top"], "name:position", "btn:Criar Categoria"] },
  "categorias-mudar-1": menu("Categorias", "/admin/categorias", ["btn:Editar", "left"]),
  "categorias-mudar-2": { page: "/admin/categorias", before: [click("btn:Editar")], mark: ["name:name", "btn:Guardar"] },

  "marcas-criar-1": menu("Marcas e Modelos", "/admin/marcas", "btn:Nova Marca"),
  "marcas-criar-2": { page: "/admin/marcas", before: [click("btn:Nova Marca"), fill("name:name", "Kubota"), fill("name:origin", "Japão")], mark: ["name:name", "name:origin", "btn:Criar Marca"] },
  "marcas-modelos-1": { page: "/admin/marcas", before: [click("main tbody button[aria-expanded]")], mark: ["menu:Marcas e Modelos", "main tbody button[aria-expanded]", "btn:Adicionar modelo"] },
  "marcas-modelos-2": { page: "/admin/marcas", before: [click("main tbody button[aria-expanded]"), click("btn:Adicionar modelo"), fill("name:name", "E35")], mark: ["name:name", "name:type", "btn:Adicionar Modelo"] },

  "precos-preco-1": { page: "/admin/precos", w: 1360, h: 900, mark: ["menu:Tabela de Preços", ['main input.pricing-input[value^="28,75"]', "left"], ["label:% Diesel", "left"], ["label:Câmbio", "left"], ["btn:Guardar Alterações", "top"], ["btn:Descarregar PDF", "top"]] },
  "precos-linhas-1": { page: "/admin/precos", w: 1360, h: 900, before: [click('main input.pricing-input[value^="28,75"]')], mark: ["menu:Tabela de Preços", ['main input.pricing-input[value^="28,75"]', "left"], ["btn:Acrescentar por baixo", "top"], ["btn:Apagar linha", "top"], ["btn:Guardar Alterações", "top"]] },

  "cotacoes-enviar-1": menu("Pedidos de Cotação", "/admin/cotacoes", "main tbody a"),
  "cotacoes-enviar-2": {
    page: "/admin/cotacoes", h: 1080, w: 1280,
    before: [["go", "btn:COT-2026-704811"], fill('[placeholder^="Descrição: peça"]', "Reparação da bomba hidráulica"), fill('main input[type="number"]#2', "18500")],
    mark: [["card:Pedido", "top"], '[placeholder^="Descrição: peça"]', 'main input[type="number"]', 'main input[type="number"]#2', "btn:Adicionar linha", "name:validUntil", ["name:terms", "left"], "btn:Enviar cotação ao cliente"],
  },
  "cotacoes-duvidas-1": menu("Pedidos de Cotação", "/admin/cotacoes", "main tbody a"),
  "cotacoes-duvidas-2": { page: "/admin/cotacoes", h: 1500, w: 1280, before: [["go", "btn:COT-2026-704811"]], mark: ["name:status", ["name:adminNotes", "left"], "btn:Guardar", ["name:body", "left"], "btn:Enviar mensagem"] },

  "conversas-responder-1": menu("Conversas com Clientes", "/admin/conversas", ["btn:Abrir", "left"]),
  "conversas-responder-2": { page: "/admin/conversas", h: 900, before: [["go", "btn:Abrir"], fill("name:body", "Bom dia. Sim, temos em stock. Quantas precisa?")], mark: [["name:body", "left"], "btn:Enviar mensagem"] },
  "conversas-escrever-1": menu("Clientes", "/admin/clientes", "btn:Carlos Exemplo"),
  "conversas-escrever-2": { page: "/admin/clientes", h: 560, before: [["go", "btn:Carlos Exemplo"]], mark: ["btn:Enviar mensagem"] },
  "conversas-escrever-3": { page: "/admin/clientes", h: 560, before: [["go", "btn:Carlos Exemplo"], ["go", "btn:Enviar mensagem"]], mark: ["name:assunto", "btn:Escrever"] },

  "encomendas-acompanhar-1": menu("Encomendas", "/admin/encomendas", "main tbody a"),
  "encomendas-acompanhar-2": { page: "/admin/encomendas", h: 980, before: [["go", "main tbody a"], fill("name:carrier", "Transportes Albimaq"), fill("name:trackingNumber", "TR-00125")], mark: ["name:status", "name:paymentStatus", "name:carrier", "name:trackingNumber", "btn:Guardar"] },

  "avaliacoes-aprovar-1": { page: "/admin/avaliacoes", w: 1320, h: 560, before: [["go", "btn:Pendentes"]], mark: ["menu:Avaliações", ["btn:Pendentes", "top"], ["title:Aprovar", "top"], ["title:Eliminar", "top"]] },
  "avaliacoes-cupao-1": menu("Cupões de Desconto", "/admin/cupoes", "btn:Novo Cupão"),
  "avaliacoes-cupao-2": { page: "/admin/cupoes", before: [click("btn:Novo Cupão"), fill("name:code", "NATAL10"), fill("name:value", "10"), fill("name:expiresAt", "2027-01-06")], mark: ["name:code", "name:type", "name:value", "name:minOrderValue", "name:expiresAt", "btn:Criar Cupão"] },

  "hero-criar-1": menu("Hero (Início)", "/admin/hero", "btn:Novo Slide"),
  "hero-criar-2": {
    page: "/admin/hero", h: 760,
    before: [click("btn:Novo Slide"), fill("name:headlineMain", "Peças para a sua frota,"), fill("name:headlineHighlight", "sempre em stock"), fill("name:description", "Peças novas, recondicionadas e usadas para as principais marcas."), fill("name:ctaLabel", "Ver peças"), fill("name:ctaHref", "/loja")],
    mark: ["name:headlineMain", "name:headlineHighlight", ["name:description", "left"], "name:ctaLabel", "name:ctaHref", ["main form label:has(input[type=file])", "top"], ["name:isActive", "right"], "btn:Criar Slide"],
  },
  "hero-esconder-1": menu("Hero (Início)", "/admin/hero", ["btn:Editar", "left"]),
  "hero-esconder-2": { page: "/admin/hero", h: 900, before: [click("btn:Editar")], mark: ["name:headlineMain", ["name:isActive", "right"], "btn:Guardar"] },

  "pagina-inicial-ordem-1": { page: "/admin/pagina-inicial", h: 760, mark: ["menu:Página Inicial", ['main button[aria-label^="Mover"][aria-label$="cima"]#3', "left"], "btn:Guardar"] },
  "pagina-inicial-testemunho-1": { page: "/admin/pagina-inicial", h: 860, before: [click("btn:Adicionar testemunho")], mark: ["menu:Página Inicial", "btn:Adicionar testemunho", ["lastrow:btn:Adicionar testemunho", "left"], "btn:Guardar"] },

  "paginas-texto-1": { page: "/admin/paginas", h: 860, mark: ["menu:Páginas", "h2:Sobre Nós", ["name:about_story", "left"], "btn:Guardar páginas"] },
  "paginas-perguntas-1": { page: "/admin/paginas", h: 760, before: [click("btn:Adicionar pergunta")], mark: ["menu:Páginas", "btn:Adicionar pergunta", ["lastrow:btn:Adicionar pergunta", "left"], "btn:Guardar páginas"] },

  "servicos-mudar-1": { page: "/admin/servicos", h: 760, mark: ["menu:Serviços e Máquinas", ["btn:Editar", "left"], ["title:Descer Empilhador 3 toneladas", "top"], ["title:Apagar Empilhador 4 toneladas", "top"], "btn:Guardar serviços"] },
  "servicos-maquina-1": { page: "/admin/servicos", h: 560, scroll: "btn:Adicionar máquina", mark: ["menu:Serviços e Máquinas", "btn:Adicionar máquina"] },
  "servicos-maquina-2": { page: "/admin/servicos", h: 900, before: [click("btn:Adicionar máquina"), fill("label:Nome", "Empilhador 5 toneladas"), fill("label:Tipo", "Empilhadores")], mark: ["label:Nome", "label:Tipo", "main label:has(input[type=file])", "btn:Guardar serviços"] },
  "servicos-outros-1": { page: "/admin/servicos", h: 1360, mark: ["menu:Serviços e Máquinas", "btn:Adicionar veículo", "btn:Adicionar serviço", "btn:Guardar serviços"] },

  "galeria-publicar-1": menu("Galeria", "/admin/galeria", "btn:Novo álbum"),
  "galeria-publicar-2": {
    page: "/admin/galeria", h: 800,
    before: [click("btn:Novo álbum"), fill("name:title", "Aniversário da Albimaq"), fill("name:category", "Aniversário"), fill("name:location", "Beira"), fill("name:description", "A equipa juntou-se para festejar mais um ano de trabalho.")],
    mark: ["name:title", "name:category", "name:eventDate", "name:location", ["name:description", "left"], "label:Escolher fotos", "btn:Publicar álbum"],
  },

  "clientes-inicio-juntar-1": menu("Clientes no Início", "/admin/parceiros", "btn:Novo Parceiro"),
  "clientes-inicio-juntar-2": { page: "/admin/parceiros", before: [click("btn:Novo Parceiro"), fill("name:name", "Empresa Exemplo")], mark: ["name:name", ["main form label:has(input[type=file])", "top"], "btn:Adicionar Parceiro"] },
  "clientes-inicio-retirar-1": { page: "/admin/parceiros", h: 560, mark: ["menu:Clientes no Início", ["btn:Editar", "left"], ["main tbody button[aria-label^=Eliminar]", "top"]] },

  "promocoes-promocao-1": menu("Promoções", "/admin/promocoes", "btn:Novo Banner"),
  "promocoes-promocao-2": { page: "/admin/promocoes", before: [click("btn:Novo Banner"), fill("name:title", "Filtros com entrega rápida"), fill("name:description", "Filtros de óleo, ar e combustível em stock."), fill("name:href", "/loja")], mark: ["name:title", ["name:description", "left"], "name:href", "name:icon", "name:gradient", "btn:Criar Banner"] },
  "promocoes-noticia-1": menu("Notícias", "/admin/blog", "btn:Nova Notícia"),
  "promocoes-noticia-2": { page: "/admin/blog/novo", h: 1080, before: [fill("name:title", "Novos empilhadores para aluguer"), fill("name:excerpt", "Chegaram dois empilhadores de 3 toneladas à nossa frota."), fill("name:content", "Já estão prontos para aluguer, com ou sem operador.")], mark: ["name:title", "name:publishedAt", ["main form label:has(input[type=file])", "top"], ["name:excerpt", "left"], ["name:content", "left"], "btn:Publicar Notícia"] },
  "promocoes-newsletter-1": { page: "/admin/newsletter", h: 760, before: [fill("label:Assunto", "Novidades de Janeiro"), fill("label:Texto", "Olá!\n\nTemos novas peças em stock e dois empilhadores para aluguer.")], mark: ["menu:Newsletter", "label:Assunto", ["label:Texto", "left"], "btn:Enviar teste para mim", "btn:Enviar a todos"] },

  "definicoes-contactos-1": { page: "/admin/definicoes", h: 960, mark: ["menu:Definições", "name:phonePrimary", "name:whatsapp", "name:email", ["name:address", "left"], "name:hours"] },
  "definicoes-contactos-2": { page: "/admin/definicoes", h: 700, mark: ["name:facebookUrl", "btn:Guardar Definições"] },
  "definicoes-modo-1": { page: "/admin/definicoes", h: 520, mark: ["menu:Definições", ["title:Modo só cotação", "left"]] },

  "cores-mudar-1": { page: "/admin/cores", w: 1400, h: 860, before: [click("title:Azul")], mark: ["menu:Cores do Site", ["#cor-brand", "left"], ["#cor-ink", "left"], ["#exemplo-cores", "top"], "btn:Guardar cores"] },
  "cores-voltar-1": { page: "/admin/cores", w: 1400, h: 860, before: [click("title:Azul")], mark: ["menu:Cores do Site", ["btn:Voltar às cores da Albimaq", "right"], "btn:Guardar cores"] },

  "administradores-criar-1": menu("Administradores", "/admin/administradores", "btn:Novo administrador"),
  "administradores-criar-2": { page: "/admin/administradores", before: [click("btn:Novo administrador"), fill("name:name", "Colega Novo"), fill("name:email", "colega.novo@albimaq.co.mz")], mark: ["name:name", "name:email", "btn:Criar administrador"] },
  "administradores-retirar-1": { page: "/admin/administradores", w: 1320, h: 560, mark: ["menu:Administradores", ["btn:Reenviar link", "top"], ["btn:Retirar acesso", "top"]] },

  "contacto-ler-1": menu("Formulário de Contacto", "/admin/mensagens", ["btn:Abrir", "left"]),
  "contacto-ler-2": { page: "/admin/mensagens", h: 560, before: [click("btn:Abrir")], mark: [["main tbody tr:nth-child(2) p", "left"], "btn:Responder por email", ["btn:Marcar como lida", "top"]] },
};

// Lists with many columns need a wider window to show them all.
for (const name of ["produtos-criar-1", "administradores-criar-1", "galeria-publicar-1", "conversas-escrever-1", "encomendas-acompanhar-1"]) SHOTS[name].w = 1280;
