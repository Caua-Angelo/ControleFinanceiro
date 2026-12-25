# Tasks

## 1. Aplicativo instalável

- [x] 1.1 Gerar em `public/icones/` os ícones de 192, 512, 512 `maskable` e 180px a partir do símbolo da marca. Verificação: `ferramentas/manifesto.test.ts` (cada arquivo existe, tem o tamanho declarado, e o `maskable` e o do iPhone não têm transparência).
- [x] 1.2 Criar `public/manifest.webmanifest` e ligá-lo no `index.html`, com o ícone e o nome para o iPhone. Verificação: `ferramentas/manifesto.test.ts` (nome, `start_url`, `display`, cores iguais às da paleta e links do `index.html`).

## 2. Conferência geral

- [x] 2.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, abrir o build no Chromium e conferir que o manifesto é aceito e que a CSP não bloqueia nada.
- [x] 2.2 Depois de publicado, conferir no site que o manifesto e os ícones são servidos com o tipo certo, e o Cauã instala no celular dele.
