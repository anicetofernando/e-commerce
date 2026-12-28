# Guia do painel

- Textos: `src/lib/admin-guide.ts`
- Imagens: `public/guia/*.jpg`
- PDF: `guia/guia-do-painel.pdf`, descarregado em `/admin/guia`

Depois de mudar os textos ou os ecrãs, com o site a correr em `127.0.0.1:3000`
e o Edge instalado:

    node scripts/make-guide.mjs <valor do cookie albimaq_session de um administrador>

Use uma base de dados de teste: as imagens mostram o que estiver nas listas.
