# Guia do painel

- Textos e passos: `src/lib/admin-guide.ts`
- Onde fica cada número na imagem: `scripts/guide-shots.mjs`
- Imagens: `public/guia/*.jpg` (tamanhos em `src/lib/admin-guide-pictures.json`)
- PDF: `guia/guia-do-painel.pdf`, descarregado em `/admin/guia`. Tem de ficar abaixo de 4 MB.

Cada imagem tem um número por passo. Se um botão ou campo mudar de nome, o
programa diz qual não encontrou.

Depois de mudar os textos ou os ecrãs, com o site a correr em `127.0.0.1:3000`
e o Edge instalado:

    node scripts/make-guide.mjs <cookie> imagens
    npm run build            (e voltar a ligar o site, para servir as imagens novas)
    node scripts/make-guide.mjs <cookie> pdf

`<cookie>` é o valor de `albimaq_session` de um administrador. Em vez de `imagens`
pode dar nomes (`hero-criar-1,fotos-uma-1`) ou uma parte (`1/2` e `2/2`, com outro
`EDGE_PORT`, para fazer duas ao mesmo tempo).

Use uma base de dados de teste: as imagens mostram o que estiver nas listas.
Nada é guardado: o programa preenche os campos mas nunca carrega em Guardar.
