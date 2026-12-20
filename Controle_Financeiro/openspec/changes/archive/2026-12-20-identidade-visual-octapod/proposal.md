# Proposal

## Why

O site vai deixar de se chamar "Controle Financeiro" e passar a se chamar **Octapod**. Hoje o nome antigo aparece no cabeçalho, no rodapé e no logo, a aba do navegador mostra `controle-financeiro`, o favicon aponta para um arquivo que não existe no build publicado e as cores estão espalhadas em mais de 200 códigos hex soltos nas telas, sem um padrão. Trocar o nome é a hora de dar ao site uma identidade própria e consistente.

## What Changes

- Nome **Octapod** em todo texto de marca visível: aba do navegador, cabeçalho, rodapé, telas de login e de cadastro. "Controle Financeiro" deixa de aparecer para o usuário.
- Logo novo do Octapod (um polvo estilizado, em SVG), no cabeçalho, no login, no cadastro e como favicon. O logo atual (moedas com setas) sai.
- Paleta nova com tema de fundo do mar, definida uma única vez como tokens do Tailwind e usada por todas as telas e pelos gráficos. As cores com significado continuam: verde para receitas, vermelho para despesas, azul para investimentos.
- Fonte da marca (Sora) com o arquivo guardado dentro do projeto e servido pelo próprio site: sem Google Fonts, sem CDN e sem pacote npm de fonte.
- Login e cadastro ganham o mesmo visual do restante do site, com o logo e o nome no topo.
- Correções que vêm junto por estarem no mesmo cabeçalho e no mesmo `index.html`: o menu do celular passa a ter o link "Cartões" (hoje só o menu do computador tem), o favicon passa a funcionar em produção e a página declara o idioma `pt-BR`.
- Sem mudança de comportamento das telas (filtros, cálculos, formulários) e sem mudança no back-end.

## Capabilities

### New Capabilities
- `identidade-visual`: nome, logo, favicon, paleta, contraste e navegação do cabeçalho que identificam o site como Octapod em todas as telas.

### Modified Capabilities
<!-- Nenhuma: resumo-filtro-mensal não muda de comportamento, só de cores. -->

## Impact

- Front-end (`Front-End/Controle_Financeiro`): `index.html`, `src/index.css`, `src/Components/layout.tsx`, `Button.tsx`, `MonthPicker.tsx`, `CustomTooltip.tsx`, as páginas `index.tsx`, `Transacao.tsx`, `Cartao.tsx`, `Categoria.tsx`, `LoginPage.tsx`, `RegisterPage.tsx`, e novos arquivos de marca (componente do logo, favicon, tokens de tema).
- Arquivo novo no front: `src/assets/fonts/sora-latin-wght-normal.woff2` (~33 KB) com a licença `OFL.txt`. Nenhuma dependência npm nova.
- Testes: novos testes Vitest para a marca e para os tokens; os testes atuais do Resumo e do seletor de mês continuam passando.
- Fora do escopo: nomes no back-end (namespaces `ControleFinanceiro.*`, Swagger, banco), nome do repositório no GitHub, nomes dos projetos e domínios na Vercel e no Render, e as imagens dos cartões dos bancos.
