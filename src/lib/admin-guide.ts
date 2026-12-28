/**
 * Step-by-step guide of the panel, shown in /admin/guia and in its PDF.
 * **Bold** marks what is written on the screen. Each group of steps has its own
 * picture, with every step's number drawn on the place to press. After changing
 * a step, or a screen, make the pictures and the PDF again: see guia/LEIA-ME.md.
 */
export type GuideTask = {
  id: string;
  title: string;
  /** One list per picture; the numbers go on from one picture to the next. */
  screens: string[][];
  /** What happens at the end. */
  done?: string;
};
export type GuideChapter = {
  id: string;
  title: string;
  /** Screen of the panel, and where it is in the menu. */
  href: string;
  menu: string;
  intro: string;
  tasks: GuideTask[];
  note?: string;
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
        intro: "É no painel que se muda tudo o que aparece no site.",
        tasks: [
          {
            id: "entrar",
            title: "Entrar no painel",
            screens: [["Abra o site e carregue em **Entrar**, no topo."], ["Escreva o seu **Email**.", "Escreva a sua **Palavra-passe**.", "Carregue em **Entrar**."]],
            done: "O painel abre logo. Se já entrou e está a ver o site, carregue no seu nome, no topo, para voltar ao painel.",
          },
          {
            id: "conhecer",
            title: "Conhecer o painel",
            screens: [
              [
                "O menu está do lado esquerdo. No telemóvel, abre-se no botão com três riscos.",
                "Um número ao lado de um nome quer dizer que há algo novo para ver.",
                "Aqui vê o resumo da loja: encomendas, clientes, mensagens e stock baixo.",
                "**Voltar ao Site** mostra o site como os clientes o veem.",
              ],
            ],
          },
          {
            id: "listas",
            title: "Usar as listas",
            screens: [
              [
                "Escreva aqui para procurar. A lista filtra-se enquanto escreve.",
                "Carregue no título de uma coluna para ordenar. Outra vez inverte, e à terceira volta ao normal.",
                "**Editar** abre os dados dessa linha.",
                "O caixote do lixo elimina a linha, depois de perguntar.",
              ],
            ],
            done: "Se a lista não couber no ecrã, deslize-a para o lado.",
          },
          {
            id: "sair",
            title: "Terminar a sessão",
            screens: [["Carregue no seu nome, no canto de cima.", "Carregue em **Terminar sessão**."]],
            done: "Faça-o sempre num computador que outras pessoas usam.",
          },
        ],
      },
      {
        id: "fotos",
        title: "Pôr e trocar fotos",
        href: "/admin/galeria",
        menu: "Em todos os ecrãs com fotos",
        intro: "As fotos põem-se sempre da mesma maneira, em qualquer parte do painel.",
        tasks: [
          {
            id: "uma",
            title: "Pôr ou trocar uma foto",
            screens: [["Abra o ecrã onde está a foto e carregue em **Editar**."], ["Carregue no botão com a seta para cima, ao lado da imagem, e escolha a foto.", "Espere que acabe de subir e carregue em **Guardar**."]],
            done: "A foto nova aparece no site no lugar da antiga.",
          },
          {
            id: "varias",
            title: "Várias fotos e vídeos de uma vez",
            screens: [["Abra o ecrã onde estão as fotos, por exemplo a **Galeria**, e carregue em **Editar**."], ["As setas por baixo da foto mudam a ordem. O primeiro é a capa.", "O **X** retira a foto ou o vídeo.", "Carregue em **Escolher fotos ou vídeos** para juntar mais. Pode escolher vários.", "Carregue em **Guardar**."]],
          },
        ],
        note: "Use fotos deitadas, nítidas e com boa luz. São aceites JPG, PNG e WebP. Na Galeria também pode pôr vídeos MP4, MOV ou WebM, até 100 MB cada (cerca de 2 minutos).",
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
        tasks: [
          {
            id: "criar",
            title: "Criar uma peça",
            screens: [
              ["No menu, carregue em **Produtos**.", "Carregue em **Novo Produto**."],
              [
                "Escreva a **Referência (SKU)** da peça.",
                "Escreva o **Nome do Produto**. O endereço da página faz-se sozinho.",
                "Escolha a **Categoria**.",
                "Escreva a **Descrição Curta**: uma frase.",
                "Escreva a **Descrição Completa**.",
                "Ponha o **Preço (MTn)**.",
                "Ponha o **Stock**: quantas tem.",
                "Escolha a **Condição**: nova, recondicionada ou usada.",
              ],
              [
                "Confirme que **Produto ativo** está marcado. Sem isso, a peça não aparece na loja.",
                "Carregue em **Carregar várias fotos** e escolha as fotos da peça.",
                "Marque os modelos de máquina em que a peça serve.",
                "Carregue em **Criar Produto**.",
              ],
            ],
            done: "A peça aparece logo na loja.",
          },
          {
            id: "mudar",
            title: "Mudar uma peça",
            screens: [
              ["No menu, carregue em **Produtos**.", "Procure a peça pelo nome ou pela referência.", "Carregue em **Editar** na linha da peça."],
              ["Mude o que precisa, por exemplo o **Preço**.", "Se quiser esconder o preço só desta peça, marque **Só por cotação**."],
              ["No fim da página, carregue em **Guardar Alterações**."],
            ],
            done: "A mudança aparece logo no site.",
          },
          {
            id: "esconder",
            title: "Esconder ou eliminar uma peça",
            screens: [["No menu, carregue em **Produtos**.", "Carregue no olho para esconder a peça sem a perder. Outra vez volta a mostrá-la.", "Carregue no caixote do lixo só se a quiser eliminar para sempre, e confirme."]],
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
        tasks: [
          {
            id: "criar",
            title: "Criar uma categoria",
            screens: [
              ["No menu, carregue em **Categorias**.", "Carregue em **Nova Categoria**."],
              ["Escreva o **Nome**.", "Se quiser, envie uma imagem.", "Em **Posição**, ponha o lugar na lista. O número mais baixo aparece primeiro.", "Carregue em **Criar Categoria**."],
            ],
            done: "A categoria fica pronta para escolher nas peças.",
          },
          {
            id: "mudar",
            title: "Mudar uma categoria",
            screens: [["No menu, carregue em **Categorias**.", "Carregue em **Editar** na linha da categoria."], ["Mude o que precisa.", "Carregue em **Guardar**."]],
          },
        ],
        note: "Só se elimina uma categoria sem peças. Passe primeiro as peças para outra.",
      },
      {
        id: "marcas",
        title: "Marcas e modelos",
        href: "/admin/marcas",
        menu: "Catálogo → Marcas e Modelos",
        intro: "As marcas aparecem na página inicial. Os modelos servem para o cliente encontrar peças pela sua máquina.",
        tasks: [
          {
            id: "criar",
            title: "Criar uma marca",
            screens: [["No menu, carregue em **Marcas e Modelos**.", "Carregue em **Nova Marca**."], ["Escreva o **Nome** da marca.", "Se souber, escreva a **Origem**: o país.", "Carregue em **Criar Marca**."]],
          },
          {
            id: "modelos",
            title: "Juntar um modelo a uma marca",
            screens: [
              ["No menu, carregue em **Marcas e Modelos**.", "Na linha da marca, carregue em **Ver modelos**.", "Carregue em **Adicionar modelo**."],
              ["Escreva o nome do **Modelo**.", "Escolha o tipo de máquina.", "Carregue em **Adicionar Modelo**."],
            ],
            done: "Já pode marcar esse modelo nas peças que lhe servem.",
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
        tasks: [
          {
            id: "preco",
            title: "Mudar um preço",
            screens: [
              [
                "No menu, carregue em **Tabela de Preços**.",
                "Carregue em cima do preço, na própria folha, e escreva o novo. Os totais fazem-se sozinhos.",
                "Se mudou, acerte a percentagem de **Diesel**.",
                "Se mudou, acerte o **Câmbio**.",
                "Carregue em **Guardar Alterações**.",
                "Carregue em **Descarregar PDF** para ver o resultado.",
              ],
            ],
          },
          {
            id: "linhas",
            title: "Juntar ou apagar uma linha",
            screens: [["No menu, carregue em **Tabela de Preços**.", "Carregue na linha que quer mexer. Os botões dela aparecem no topo.", "**Acrescentar por baixo** cria uma linha nova.", "**Apagar linha** retira-a.", "Carregue em **Guardar Alterações**."]],
          },
        ],
      },
    ],
  },
  {
    part: "Clientes e vendas",
    chapters: [
      {
        id: "cotacoes",
        title: "Pedidos de cotação",
        href: "/admin/cotacoes",
        menu: "Vendas → Pedidos de Cotação",
        intro: "Os pedidos feitos no site chegam aqui e por email.",
        tasks: [
          {
            id: "enviar",
            title: "Responder com uma cotação",
            screens: [
              ["No menu, carregue em **Pedidos de Cotação**.", "Carregue no número do pedido."],
              [
                "Leia o que o cliente quer.",
                "Escreva a descrição da linha: a peça ou o serviço.",
                "Ponha a quantidade.",
                "Ponha o preço de cada um.",
                "Se precisar de mais linhas, carregue em **Adicionar linha**.",
                "Escolha até quando a cotação é **válida**.",
                "Reveja as **Condições**, que o cliente vê.",
                "Carregue em **Enviar cotação ao cliente**.",
              ],
            ],
            done: "O cliente recebe a cotação por email e pode aceitá-la ou recusá-la.",
          },
          {
            id: "duvidas",
            title: "Tirar dúvidas e mudar o estado",
            screens: [
              ["No menu, carregue em **Pedidos de Cotação**.", "Carregue no número do pedido."],
              [
                "Mude o **Estado** do pedido.",
                "Escreva **Notas internas**, se quiser. Só a empresa as vê.",
                "Carregue em **Guardar**.",
                "Para perguntar algo ao cliente, escreva em **Mensagens com o cliente**.",
                "Carregue em **Enviar mensagem**.",
              ],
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
        tasks: [
          {
            id: "responder",
            title: "Responder a uma mensagem",
            screens: [
              ["No menu, carregue em **Conversas com Clientes**.", "Carregue em **Abrir** na conversa."],
              ["Escreva a resposta.", "Carregue em **Enviar mensagem**."],
            ],
            done: "O cliente é avisado por email.",
          },
          {
            id: "escrever",
            title: "Escrever primeiro a um cliente",
            screens: [
              ["No menu, carregue em **Clientes**.", "Carregue no nome do cliente."],
              ["Na ficha do cliente, carregue em **Enviar mensagem**."],
              ["Escolha o assunto na lista.", "Carregue em **Escrever**, e depois escreva e envie a mensagem."],
            ],
          },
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
            id: "acompanhar",
            title: "Acompanhar uma encomenda",
            screens: [
              ["No menu, carregue em **Encomendas**.", "Carregue no número da encomenda."],
              [
                "Mude o **Estado da Encomenda**.",
                "Mude o **Estado do Pagamento**.",
                "Se já foi enviada, escreva a **Transportadora**.",
                "Escreva o **Número de Rastreio**.",
                "Carregue em **Guardar**.",
              ],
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
          {
            id: "aprovar",
            title: "Aprovar uma avaliação",
            screens: [["No menu, carregue em **Avaliações**.", "Carregue em **Pendentes**.", "Leia e carregue no visto para aprovar.", "Se não servir, carregue no caixote do lixo."]],
            done: "A avaliação aprovada aparece na página da peça.",
          },
          {
            id: "cupao",
            title: "Criar um cupão de desconto",
            screens: [
              ["No menu, carregue em **Cupões de Desconto**.", "Carregue em **Novo Cupão**."],
              ["Escreva o **Código** que o cliente vai usar.", "Escolha o **Tipo**: percentagem ou meticais.", "Ponha o **Valor**.", "Se quiser, ponha uma compra mínima.", "Se quiser, escolha a data em que acaba.", "Carregue em **Criar Cupão**."],
            ],
          },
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
        tasks: [
          {
            id: "criar",
            title: "Criar um slide",
            screens: [
              ["No menu, carregue em **Hero (Início)**.", "Carregue em **Novo Slide**."],
              [
                "Escreva o **Título Principal**.",
                "Escreva o **Título em Destaque**, que aparece a laranja.",
                "Escreva a **Descrição**.",
                "Escreva o **Texto do Botão**.",
                "Escreva para onde o botão leva, por exemplo /loja.",
                "Carregue na seta para enviar a imagem. Fica melhor sem fundo (PNG transparente).",
                "Deixe **Ativo** marcado.",
                "Carregue em **Criar Slide**.",
              ],
            ],
            done: "O slide começa a passar no topo da página inicial.",
          },
          {
            id: "esconder",
            title: "Mudar ou esconder um slide",
            screens: [["No menu, carregue em **Hero (Início)**.", "Carregue em **Editar** no slide."], ["Mude o texto que quiser.", "Para o esconder sem o perder, tire a marca de **Ativo**.", "Carregue em **Guardar**."]],
          },
        ],
      },
      {
        id: "pagina-inicial",
        title: "Ordem e textos da página inicial",
        href: "/admin/pagina-inicial",
        menu: "Conteúdo → Página Inicial",
        intro: "Aqui muda-se a ordem das secções e os textos da página inicial.",
        tasks: [
          { id: "ordem", title: "Mudar a ordem das secções", screens: [["No menu, carregue em **Página Inicial**.", "Use as setas para subir ou descer cada secção.", "Carregue em **Guardar**."]] },
          {
            id: "testemunho",
            title: "Juntar o testemunho de um cliente",
            screens: [["No menu, carregue em **Página Inicial**.", "Desça até **Testemunhos de clientes** e carregue em **Adicionar testemunho**.", "Escreva o nome, a empresa e as palavras do cliente.", "Carregue em **Guardar**."]],
            done: "Use só palavras verdadeiras, com autorização do cliente.",
          },
        ],
      },
      {
        id: "paginas",
        title: "Sobre Nós, perguntas, contacto e termos",
        href: "/admin/paginas",
        menu: "Conteúdo → Páginas",
        intro: "Neste ecrã estão os textos de todas as páginas do site.",
        tasks: [
          {
            id: "texto",
            title: "Mudar o texto de uma página",
            screens: [["No menu, carregue em **Páginas**.", "Procure a página: cada uma tem o seu quadro.", "Mude o texto. Nos textos compridos, deixe uma linha em branco entre parágrafos.", "Carregue em **Guardar páginas**."]],
          },
          {
            id: "perguntas",
            title: "Juntar uma pergunta frequente",
            screens: [["No menu, carregue em **Páginas**.", "Desça até **Perguntas Frequentes** e carregue em **Adicionar pergunta**.", "Escreva a pergunta e a resposta.", "Carregue em **Guardar páginas**."]],
            done: "As perguntas aparecem no fim da página Sobre Nós.",
          },
        ],
      },
      {
        id: "servicos",
        title: "Máquinas de aluguer, transporte e oficina",
        href: "/admin/servicos",
        menu: "Conteúdo → Serviços e Máquinas",
        intro: "São as listas que aparecem dentro de cada serviço.",
        tasks: [
          {
            id: "mudar",
            title: "Mudar uma máquina",
            screens: [["No menu, carregue em **Serviços e Máquinas**.", "Carregue em **Editar** na máquina.", "As setas mudam a ordem na página.", "O caixote do lixo retira a máquina.", "Carregue em **Guardar serviços**."]],
          },
          {
            id: "maquina",
            title: "Juntar uma máquina de aluguer",
            screens: [["No menu, carregue em **Serviços e Máquinas**.", "No fim da lista de máquinas, carregue em **Adicionar máquina**."], ["Escreva o **Nome**.", "Escreva o **Tipo**. Serve de filtro na página.", "Envie a foto da máquina.", "Carregue em **Guardar serviços**."]],
            done: "A máquina aparece na página Aluguer.",
          },
          {
            id: "outros",
            title: "Juntar um veículo ou um serviço da oficina",
            screens: [["No menu, carregue em **Serviços e Máquinas**.", "Em **Transporte: equipamento**, carregue em **Adicionar veículo**.", "Ou, em **Manutenção: serviços da oficina**, carregue em **Adicionar serviço**.", "Preencha como numa máquina e carregue em **Guardar serviços**."]],
          },
        ],
      },
      {
        id: "galeria",
        title: "Galeria",
        href: "/admin/galeria",
        menu: "Conteúdo → Galeria",
        intro: "Fotos e vídeos de aniversários, comemorações e outros momentos da empresa. O evento mais recente aparece em grande e os outros por baixo.",
        tasks: [
          {
            id: "publicar",
            title: "Publicar um evento",
            screens: [
              ["No menu, carregue em **Galeria**.", "Carregue em **Novo álbum**."],
              [
                "Escreva o **Título**.",
                "Escolha ou escreva o **Tema**.",
                "Escolha a **Data do evento**. É ela que decide qual aparece em grande.",
                "Escreva o **Local**.",
                "Escreva a **Descrição**: o que se festejou e quem esteve.",
                "Carregue em **Escolher fotos ou vídeos** e espere que acabem de subir. O primeiro é a capa.",
                "Carregue em **Publicar álbum**.",
              ],
            ],
            done: "O álbum aparece na página Galeria.",
          },
        ],
        note: "Peça autorização às pessoas antes de publicar as suas fotos ou vídeos.",
      },
      {
        id: "clientes-inicio",
        title: "Logótipos de clientes",
        href: "/admin/parceiros",
        menu: "Conteúdo → Clientes no Início",
        intro: "São os logótipos que passam na página inicial. Se a lista estiver vazia, carregue primeiro em **Trazer os logótipos para a lista**.",
        tasks: [
          {
            id: "juntar",
            title: "Juntar um logótipo",
            screens: [["No menu, carregue em **Clientes no Início**.", "Carregue em **Novo Parceiro**."], ["Escreva o nome da empresa.", "Carregue na seta e envie o logótipo.", "Carregue em **Adicionar Parceiro**."]],
          },
          { id: "retirar", title: "Mudar ou retirar um logótipo", screens: [["No menu, carregue em **Clientes no Início**.", "Carregue em **Editar** para mudar o logótipo ou o esconder.", "Carregue no caixote do lixo para o retirar."]] },
        ],
      },
      {
        id: "promocoes",
        title: "Promoções, notícias e newsletter",
        href: "/admin/promocoes",
        menu: "Conteúdo → Promoções, Notícias e Newsletter",
        intro: "Três maneiras de dar novidades aos clientes.",
        tasks: [
          {
            id: "promocao",
            title: "Criar uma promoção",
            screens: [
              ["No menu, carregue em **Promoções**.", "Carregue em **Novo Banner**."],
              ["Escreva o **Título**.", "Escreva a **Descrição**.", "Escreva o **Destino**: a página que abre.", "Escolha o **Ícone**.", "Escolha a **Cor**.", "Carregue em **Criar Banner**."],
            ],
          },
          {
            id: "noticia",
            title: "Publicar uma notícia",
            screens: [
              ["No menu, carregue em **Notícias**.", "Carregue em **Nova Notícia**."],
              ["Escreva o **Título**.", "Escolha a **Data**. Com uma data futura, só aparece nesse dia.", "Envie a fotografia.", "Escreva a **Entrada**: uma ou duas frases.", "Escreva o **Texto da notícia**.", "Carregue em **Publicar Notícia**."],
            ],
          },
          {
            id: "newsletter",
            title: "Enviar a newsletter",
            screens: [["No menu, carregue em **Newsletter**.", "Escreva o **Assunto**.", "Escreva o **Texto**.", "Carregue em **Enviar teste para mim** e veja como fica no seu email.", "Se estiver bem, carregue em **Enviar a todos**."]],
            done: "Não feche a página até acabar de enviar.",
          },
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
        tasks: [
          {
            id: "contactos",
            title: "Mudar os contactos",
            screens: [
              ["No menu, carregue em **Definições**.", "Mude os telefones.", "Mude o **WhatsApp**.", "Mude o **Email**. É para aqui que vão os pedidos e as mensagens do site.", "Mude a **Morada**.", "Mude o **Horário**."],
              ["Em **Redes sociais**, cole o endereço das páginas da empresa. Só aparecem as que preencher.", "Carregue em **Guardar Definições**."],
            ],
            done: "Os contactos mudam em todo o site ao mesmo tempo.",
          },
          {
            id: "modo",
            title: "Mostrar ou esconder os preços",
            screens: [["No menu, carregue em **Definições**.", "Carregue no botão do **Modo só cotação**."]],
            done: "Ligado, o site não mostra preços nem carrinho. Desligado, os clientes veem os preços e compram no site.",
          },
        ],
      },
      {
        id: "cores",
        title: "Cores do site",
        href: "/admin/cores",
        menu: "Sistema → Cores do Site",
        intro: "São duas cores: a principal, dos botões e do menu, e a escura, do rodapé e dos títulos. Mudam no site, no painel e nos emails.",
        tasks: [
          {
            id: "mudar",
            title: "Trocar as cores",
            screens: [["No menu, carregue em **Cores do Site**.", "Escolha a **Cor principal**: carregue numa das sugestões ou no quadrado grande para qualquer outra.", "Escolha a **Cor escura** da mesma maneira.", "Veja o exemplo antes de guardar.", "Carregue em **Guardar cores**."]],
            done: "As cores mudam em todo o site ao mesmo tempo.",
          },
          {
            id: "voltar",
            title: "Voltar às cores da Albimaq",
            screens: [["No menu, carregue em **Cores do Site**.", "Carregue em **Voltar às cores da Albimaq**.", "Carregue em **Guardar cores**."]],
          },
        ],
        note: "Se escolher uma cor muito clara, o site usa um tom mais escuro dela, para as letras brancas se lerem.",
      },
      {
        id: "administradores",
        title: "Dar acesso a um colega",
        href: "/admin/administradores",
        menu: "Sistema → Administradores",
        intro: "Cada pessoa deve ter o seu próprio acesso. Não partilhe a palavra-passe.",
        tasks: [
          {
            id: "criar",
            title: "Criar um administrador",
            screens: [["No menu, carregue em **Administradores**.", "Carregue em **Novo administrador**."], ["Escreva o **Nome** da pessoa.", "Escreva o **Email** dela.", "Carregue em **Criar administrador**."]],
            done: "A pessoa recebe um email com um link para escolher a sua palavra-passe.",
          },
          { id: "retirar", title: "Reenviar o link ou retirar o acesso", screens: [["No menu, carregue em **Administradores**.", "Se o email não chegou, carregue em **Reenviar link**.", "Se a pessoa já não deve entrar, carregue em **Retirar acesso** e confirme."]] },
        ],
      },
      {
        id: "contacto",
        title: "Mensagens do formulário de contacto",
        href: "/admin/mensagens",
        menu: "Sistema → Formulário de Contacto",
        intro: "Aqui ficam as mensagens de quem escreveu pela página Contacto, mesmo sem ter conta.",
        tasks: [
          {
            id: "ler",
            title: "Ler e responder",
            screens: [["No menu, carregue em **Formulário de Contacto**.", "Carregue em **Abrir** na linha da mensagem."], ["Leia a mensagem.", "Carregue em **Responder por email**.", "Carregue em **Marcar como lida** para saber que já tratou."]],
          },
        ],
      },
    ],
  },
];

export const GUIDE_PDF = "Guia-do-Painel-Albimaq.pdf";

export const guideChapters = GUIDE.flatMap((p) => p.chapters.map((c) => ({ ...c, part: p.part }))).map((c, i) => ({ ...c, number: i + 1 }));

/** Name of the picture in public/guia. */
export const guideImage = (chapter: string, task: string, screen: number) => `${chapter}-${task}-${screen + 1}`;

/** Number of the first step of each picture of a task. */
export const firstSteps = (task: GuideTask) => task.screens.map((_, i) => 1 + task.screens.slice(0, i).reduce((n, s) => n + s.length, 0));
