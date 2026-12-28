/**
 * Step-by-step guide of the panel, shown in /admin/guia and in its PDF.
 * **Bold** marks what is written on the screen. After changing it, or a screen it
 * shows, make the pictures and the PDF again: see guia/LEIA-ME.md.
 */
export type GuideChapter = {
  id: string;
  title: string;
  /** Screen of the panel, and where it is in the menu. */
  href: string;
  menu: string;
  intro: string;
  tasks: { title: string; steps: string[] }[];
  note?: string;
  /** Picture in public/guia. */
  image?: string;
};

export const GUIDE: { part: string; chapters: GuideChapter[] }[] = [
  {
    part: "Começar",
    chapters: [
      {
        id: "entrar",
        title: "Entrar e conhecer o painel",
        href: "/admin",
        menu: "Painel",
        intro: "É no painel que se muda tudo o que aparece no site. Entra-se com o email e a palavra-passe de administrador.",
        image: "painel",
        tasks: [
          {
            title: "Entrar",
            steps: [
              "Abra o site e carregue em **Entrar**, no topo.",
              "Escreva o seu email e a sua palavra-passe. O painel abre logo.",
              "Se já entrou e está a ver o site, carregue no seu nome, no topo, para voltar ao painel.",
            ],
          },
          {
            title: "Encontrar o que procura",
            steps: [
              "O menu fica do lado esquerdo. No telemóvel, abre-se no botão com três riscos.",
              "Um número ao lado de um nome do menu quer dizer que há algo novo para ver.",
              "Nas listas, **Editar** abre os dados daquela linha e o caixote do lixo elimina-a, depois de perguntar.",
              "Para ordenar uma lista, carregue no título da coluna: uma vez põe por ordem, outra vez inverte, a terceira volta ao normal. Se a lista não couber no ecrã, deslize-a para o lado.",
              "Nada muda no site antes de carregar em **Guardar**.",
            ],
          },
        ],
        note: "Quando acabar, carregue no seu nome, no canto de cima, e em **Terminar sessão**, sobretudo num computador que outras pessoas usam.",
      },
      {
        id: "fotos",
        title: "Pôr e trocar fotos",
        href: "/admin/produtos",
        menu: "Em todos os ecrãs com fotos",
        intro: "As fotos põem-se sempre da mesma maneira, em qualquer parte do painel.",
        tasks: [
          {
            title: "Enviar uma foto",
            steps: [
              "Carregue no botão com a seta para cima, ou em **Trocar foto** ou **Escolher fotos**, conforme o ecrã.",
              "Escolha a foto no computador ou no telemóvel e espere que acabe de subir.",
              "Carregue em **Guardar** no fim do formulário.",
            ],
          },
          {
            title: "Várias fotos",
            steps: ["Pode escolher várias de uma vez.", "Use as setas por baixo de cada foto para mudar a ordem. A primeira é a capa.", "Use o **X** para retirar uma foto."],
          },
        ],
        note: "Use fotos deitadas, com boa luz e nítidas. São aceites JPG, PNG e WebP.",
      },
    ],
  },
  {
    part: "Catálogo",
    chapters: [
      {
        id: "produtos",
        title: "Peças e produtos",
        href: "/admin/produtos",
        menu: "Catálogo → Produtos",
        intro: "Cada peça da loja é um produto. Aqui cria-se, muda-se e esconde-se.",
        image: "produto",
        tasks: [
          {
            title: "Criar uma peça",
            steps: [
              "Carregue em **Novo Produto**.",
              "Preencha **Nome do Produto**, **Referência (SKU)** e **Categoria**. O endereço da página faz-se sozinho.",
              "Escreva a **Descrição Curta** e a **Descrição Completa**.",
              "Ponha o **Preço (MTn)** e o **Stock**, e escolha a **Condição**: nova, recondicionada ou usada.",
              "Junte as **Fotos da peça**.",
              "Em **Compatibilidade com Máquinas**, marque os modelos em que a peça serve.",
              "Confirme que **Produto ativo (visível na loja)** está marcado e carregue em **Criar Produto**.",
            ],
          },
          {
            title: "Mudar, esconder ou eliminar",
            steps: [
              "Procure a peça pelo nome ou pela referência. A lista filtra-se enquanto escreve.",
              "Carregue em **Editar**, mude o que precisa e carregue em **Guardar Alterações**.",
              "Para a esconder sem a perder, tire a marca de **Produto ativo**.",
              "**Só por cotação** esconde o preço só dessa peça.",
            ],
          },
        ],
        note: "Duas peças não podem ter a mesma referência. O painel avisa se já existir.",
      },
      {
        id: "categorias",
        title: "Categorias",
        href: "/admin/categorias",
        menu: "Catálogo → Categorias",
        intro: "São os grupos de peças que aparecem no botão Categorias do menu e nos filtros da loja.",
        image: "categorias",
        tasks: [
          { title: "Criar", steps: ["Carregue em **Nova Categoria**.", "Escreva o **Nome** e, se quiser, a imagem e a descrição.", "Em **Posição**, ponha o lugar na lista: o número mais baixo aparece primeiro.", "Carregue em **Criar Categoria**."] },
          { title: "Mudar ou eliminar", steps: ["Carregue em **Editar** na linha da categoria, mude e carregue em **Guardar**.", "Só se elimina uma categoria sem peças. Passe primeiro as peças para outra."] },
        ],
      },
      {
        id: "marcas",
        title: "Marcas e modelos",
        href: "/admin/marcas",
        menu: "Catálogo → Marcas e Modelos",
        intro: "As marcas aparecem na página inicial. Os modelos servem para o cliente encontrar peças pela sua máquina.",
        image: "marcas",
        tasks: [
          { title: "Criar uma marca", steps: ["Carregue em **Nova Marca**.", "Escreva o **Nome** e, se souber, a **Origem**.", "Carregue em **Criar Marca**."] },
          {
            title: "Juntar modelos",
            steps: [
              "Na linha da marca, carregue no número de modelos (**Ver modelos**).",
              "Carregue em **Adicionar modelo**.",
              "Escreva o **Modelo**, escolha o **Tipo** e, se souber, os anos.",
              "Carregue em **Adicionar Modelo**. Depois já o pode marcar nas peças.",
            ],
          },
        ],
        note: "Ao eliminar uma marca, os seus modelos também são eliminados.",
      },
      {
        id: "precos",
        title: "Tabela de preços",
        href: "/admin/precos",
        menu: "Catálogo → Tabela de Preços",
        intro: "É a tabela de aluguer de equipamentos e de mão-de-obra, em português e inglês, pronta a descarregar em PDF.",
        image: "precos",
        tasks: [
          { title: "Mudar um preço", steps: ["Carregue em cima do preço, na própria folha, e escreva o novo.", "Os totais fazem-se sozinhos.", "No topo pode mudar a **% Diesel** e o **Câmbio**.", "Carregue em **Guardar Alterações**."] },
          { title: "Juntar ou apagar linhas", steps: ["Carregue numa linha. No topo aparecem os botões dessa linha.", "Use **Acrescentar por baixo**, as setas para mudar de lugar, ou **Apagar linha**.", "Guarde e carregue em **Descarregar PDF** para ver o resultado."] },
        ],
      },
    ],
  },
  {
    part: "Clientes e vendas",
    chapters: [
      {
        id: "cotacoes",
        title: "Responder a um pedido de cotação",
        href: "/admin/cotacoes",
        menu: "Vendas → Pedidos de Cotação",
        intro: "Os pedidos feitos no site chegam aqui e por email.",
        image: "cotacoes",
        tasks: [
          {
            title: "Enviar a cotação",
            steps: [
              "Abra o pedido. Vê o que o cliente quer, as fotos e os contactos.",
              "Em cada linha, escreva a descrição, a quantidade e o preço. Use **Adicionar linha** se precisar.",
              "Escolha a data em **Válida até** e veja as **Condições (o cliente vê)**.",
              "Carregue em **Enviar cotação ao cliente**. O cliente recebe-a por email e pode aceitá-la ou recusá-la.",
            ],
          },
          {
            title: "Tirar dúvidas e fechar",
            steps: [
              "Em **Mensagens com o cliente**, escreva a sua pergunta. Fica guardada junto do pedido.",
              "Mude o **Estado** e carregue em **Guardar**.",
              "As **Notas internas** só são vistas pela empresa.",
            ],
          },
        ],
      },
      {
        id: "conversas",
        title: "Conversas com clientes",
        href: "/admin/conversas",
        menu: "Vendas → Conversas com Clientes",
        intro: "Cada conversa é sobre uma peça, um serviço, uma cotação ou uma encomenda. O assunto está sempre à vista.",
        image: "conversas",
        tasks: [
          { title: "Responder", steps: ["As conversas por ler têm a marca **Nova**.", "Carregue em **Abrir**. No topo está o assunto: carregue nele para ver a peça ou a encomenda.", "Escreva e carregue em **Enviar mensagem**. O cliente é avisado por email."] },
          { title: "Escrever primeiro", steps: ["Vá a **Clientes** e abra a ficha do cliente.", "Carregue em **Enviar mensagem**.", "Escolha o assunto na lista e carregue em **Escrever**."] },
        ],
      },
      {
        id: "encomendas",
        title: "Encomendas",
        href: "/admin/encomendas",
        menu: "Vendas → Encomendas",
        intro: "Só há encomendas quando o site vende com preços. No modo só cotação, use os pedidos de cotação.",
        tasks: [
          {
            title: "Acompanhar uma encomenda",
            steps: [
              "Abra a encomenda para ver os artigos, a morada e o pagamento.",
              "Mude o **Estado da Encomenda** e o **Estado do Pagamento**.",
              "Se já foi enviada, escreva a **Transportadora** e o **Número de Rastreio**.",
              "Carregue em **Guardar**.",
            ],
          },
        ],
      },
      {
        id: "avaliacoes",
        title: "Avaliações e cupões",
        href: "/admin/avaliacoes",
        menu: "Vendas → Avaliações e Cupões de Desconto",
        intro: "Uma avaliação só aparece no site depois de a aprovar.",
        tasks: [
          { title: "Aprovar uma avaliação", steps: ["Abra **Avaliações** e escolha **Pendentes**.", "Leia e carregue no visto para aprovar, ou no caixote do lixo para eliminar."] },
          { title: "Criar um cupão", steps: ["Abra **Cupões de Desconto** e carregue em **Novo Cupão**.", "Escreva o **Código** e o **Valor**, em percentagem ou em meticais.", "Se quiser, ponha compra mínima, limite de usos e data de fim.", "Carregue em **Criar Cupão**."] },
        ],
      },
    ],
  },
  {
    part: "Conteúdo do site",
    chapters: [
      {
        id: "hero",
        title: "Imagens grandes do início",
        href: "/admin/hero",
        menu: "Conteúdo → Hero (Início)",
        intro: "São as imagens que passam no topo da página inicial.",
        image: "hero",
        tasks: [
          {
            title: "Criar ou mudar um slide",
            steps: [
              "Carregue em **Novo Slide**, ou em **Editar** num que já existe.",
              "Escreva o **Título Principal** e o **Título em Destaque (laranja)**.",
              "Escreva a **Descrição**, o **Texto do Botão** e para onde o botão leva.",
              "Envie a **Imagem**. Fica melhor sem fundo (PNG transparente).",
              "Deixe **Ativo** marcado e guarde.",
            ],
          },
        ],
        note: "Para esconder um slide sem o perder, tire a marca de **Ativo**.",
      },
      {
        id: "pagina-inicial",
        title: "Ordem e textos da página inicial",
        href: "/admin/pagina-inicial",
        menu: "Conteúdo → Página Inicial",
        intro: "Aqui muda-se a ordem das secções e os textos da página inicial.",
        image: "pagina-inicial",
        tasks: [
          { title: "Mudar a ordem", steps: ["Em **Ordem das secções**, use as setas para subir ou descer cada secção.", "Carregue em **Guardar**."] },
          { title: "Mudar textos e testemunhos", steps: ["Mude os textos do menu Serviços e da faixa “Não encontrou a peça?”.", "Em **Testemunhos de clientes**, carregue em **Adicionar testemunho**. Use só palavras verdadeiras de clientes.", "Carregue em **Guardar**."] },
        ],
      },
      {
        id: "paginas",
        title: "Sobre Nós, perguntas, contacto e termos",
        href: "/admin/paginas",
        menu: "Conteúdo → Páginas",
        intro: "Neste ecrã estão os textos de todas as páginas do site.",
        image: "paginas",
        tasks: [
          { title: "Mudar um texto", steps: ["Procure a página: **Sobre Nós**, **Serviços**, **Contacto**, **Termos e Condições**, **Política de Privacidade** ou **Rodapé**.", "Mude o texto. Nos textos compridos, deixe uma linha em branco entre parágrafos.", "Carregue em **Guardar páginas**."] },
          { title: "Perguntas frequentes", steps: ["Vá a **Perguntas Frequentes** e carregue em **Adicionar pergunta**.", "Escreva a pergunta e a resposta. Use as setas para mudar a ordem.", "Carregue em **Guardar páginas**. As perguntas aparecem no fim da página Sobre Nós."] },
        ],
      },
      {
        id: "servicos",
        title: "Máquinas de aluguer, transporte e oficina",
        href: "/admin/servicos",
        menu: "Conteúdo → Serviços e Máquinas",
        intro: "São as listas que aparecem dentro de cada serviço.",
        image: "servicos",
        tasks: [
          {
            title: "Juntar uma máquina",
            steps: [
              "Em **Aluguer: máquinas**, carregue em **Adicionar máquina**.",
              "Escreva o nome, o tipo e a capacidade, e envie a foto.",
              "Use as setas para mudar a ordem.",
              "Carregue em **Guardar serviços**.",
            ],
          },
          { title: "Transporte e oficina", steps: ["Faça o mesmo em **Transporte: equipamento**, com **Adicionar veículo**.", "Em **Manutenção: serviços da oficina**, use **Adicionar serviço**.", "Carregue em **Guardar serviços**."] },
        ],
      },
      {
        id: "galeria",
        title: "Galeria",
        href: "/admin/galeria",
        menu: "Conteúdo → Galeria",
        intro: "Para aniversários, comemorações e outros momentos da empresa. O evento mais recente aparece em grande e os outros por baixo.",
        image: "galeria",
        tasks: [
          {
            title: "Publicar um evento",
            steps: [
              "Carregue em **Novo álbum**.",
              "Escreva o **Título** e escolha o **Tema**.",
              "Ponha a **Data do evento** e o **Local**.",
              "Escreva a **Descrição**: o que se festejou e quem esteve.",
              "Escolha as fotos. A primeira é a capa.",
              "Carregue em **Publicar álbum**.",
            ],
          },
        ],
        note: "É a data do evento que decide qual aparece em grande. Peça autorização às pessoas antes de publicar as suas fotos.",
      },
      {
        id: "clientes-inicio",
        title: "Logótipos de clientes",
        href: "/admin/parceiros",
        menu: "Conteúdo → Clientes no Início",
        intro: "São os logótipos que passam na página inicial.",
        tasks: [
          {
            title: "Juntar ou retirar um logótipo",
            steps: [
              "Se a lista estiver vazia, carregue primeiro em **Trazer os logótipos para a lista**.",
              "Carregue em **Novo Parceiro**, escreva o nome e envie o logótipo.",
              "Para retirar, use o caixote do lixo. Para esconder, tire a marca de **Ativo**.",
            ],
          },
        ],
      },
      {
        id: "promocoes",
        title: "Promoções, notícias e newsletter",
        href: "/admin/promocoes",
        menu: "Conteúdo → Promoções, Notícias e Newsletter",
        intro: "Três maneiras de dar novidades aos clientes.",
        tasks: [
          { title: "Promoção", steps: ["Abra **Promoções** e carregue em **Novo Banner**.", "Escreva o título e a descrição, e escolha para onde leva, o ícone e a cor.", "Carregue em **Criar Banner**."] },
          { title: "Notícia", steps: ["Abra **Notícias** e carregue em **Nova Notícia**.", "Preencha o título, a fotografia e o texto.", "Carregue em **Publicar Notícia**. Com uma data futura, só aparece nesse dia."] },
          { title: "Newsletter", steps: ["Abra **Newsletter** e escreva o assunto e o texto.", "Carregue em **Enviar teste para mim** e veja como fica no seu email.", "Se estiver bem, carregue em **Enviar a todos**. Não feche a página até acabar."] },
        ],
      },
    ],
  },
  {
    part: "Sistema",
    chapters: [
      {
        id: "definicoes",
        title: "Contactos, horário e modo de venda",
        href: "/admin/definicoes",
        menu: "Sistema → Definições",
        intro: "Os dados da empresa aparecem no topo, no rodapé, na página Contacto e nos emails. Mudam-se num só lugar.",
        image: "definicoes",
        tasks: [
          { title: "Mudar os contactos", steps: ["Mude os telefones, o WhatsApp, o email, a morada ou o horário.", "Em **Redes sociais**, cole o endereço das páginas da empresa. Só aparecem as que preencher.", "Carregue em **Guardar Definições**."] },
          { title: "Mostrar ou esconder preços", steps: ["No topo está o **Modo de venda**.", "Ligado, o site é **Só cotação**: não mostra preços nem carrinho.", "Desligado, os clientes veem os preços e compram no site."] },
        ],
        note: "As mensagens e os pedidos do site são enviados para o email que está aqui. Confirme que está certo.",
      },
      {
        id: "administradores",
        title: "Dar acesso a um colega",
        href: "/admin/administradores",
        menu: "Sistema → Administradores",
        intro: "Cada pessoa deve ter o seu próprio acesso. Não partilhe a palavra-passe.",
        tasks: [
          { title: "Criar um administrador", steps: ["Carregue em **Novo administrador**.", "Escreva o nome e o email da pessoa.", "Carregue em **Criar administrador**. Ela recebe um link para escolher a palavra-passe.", "Se o email não chegou, carregue em **Reenviar link**."] },
          { title: "Retirar o acesso", steps: ["Carregue em **Retirar acesso** na linha da pessoa e confirme."] },
        ],
      },
      {
        id: "contacto",
        title: "Mensagens do formulário de contacto",
        href: "/admin/mensagens",
        menu: "Sistema → Formulário de Contacto",
        intro: "Aqui ficam as mensagens de quem escreveu pela página Contacto, mesmo sem ter conta.",
        tasks: [{ title: "Ler e responder", steps: ["Carregue em **Abrir** na linha da mensagem.", "Carregue em **Responder por email**.", "Use **Marcar como lida** para saber o que já tratou."] }],
      },
    ],
  },
];

export const GUIDE_PDF = "Guia-do-Painel-Albimaq.pdf";
