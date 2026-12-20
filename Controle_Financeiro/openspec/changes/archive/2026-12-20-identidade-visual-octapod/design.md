# Design

## Context

O front é React 19 + Vite + Tailwind v4 (`@import "tailwindcss"` em `src/index.css`, sem `@theme`). As cores estão escritas como hex direto nas classes (`bg-[#3E5C76]`, `text-[#1D2D44]` etc.): cerca de 220 ocorrências em 12 arquivos, com duas famílias misturadas (azul-acinzentado no Resumo, verde-sálvia em botões, login e paginação). Os gráficos do Recharts recebem cores como string em props (`fill`, `stroke`). O logo é `src/assets/logo.png` (moeda com setas), importado só em `layout.tsx`. O `index.html` aponta o favicon para `../src/assets/logo.png` com tipo `image/svg+png`, caminho que não existe no build publicado na Vercel, e declara `lang="en"`. O menu mobile de `layout.tsx` não tem o link "Cartões". Já existem Vitest, Testing Library e jsdom (`vite.config.ts`, `src/test/setup.ts`).

## Goals / Non-Goals

**Goals:**
- Um único lugar para as cores e a fonte, usado pelas classes Tailwind e pelos gráficos.
- Marca (nome e logo) em um componente reutilizado no cabeçalho, no login e no cadastro.
- Testes automáticos que impeçam a volta do nome antigo, de hex soltos e de contraste ruim.

**Non-Goals:**
- Modo escuro, troca de tema pelo usuário.
- Redesenho de layout ou de fluxo das telas; só cores, tipografia, marca e o cabeçalho.
- Ícones das telas (`finance.png`, `pencil.png` etc.) e imagens dos cartões dos bancos continuam como estão.

## Decisions

### 1. Paleta "fundo do mar" em tokens `@theme`
Tokens definidos em `src/index.css` com `@theme`, o que gera classes como `bg-abismo`, `text-tinta`, `ring-tinta/30`:

| Token | Hex | Uso |
|---|---|---|
| `abismo` | `#0B1D33` | cabeçalho, card de saldo, texto principal |
| `oceano` | `#13385E` | fundo do app (telas, login e cadastro), hover no cabeçalho, fundos secundários escuros |
| `tinta` | `#6D4AFF` | cor da marca: botão principal, foco, destaques, logo |
| `tinta-escura` | `#5A38E6` | hover do botão principal |
| `tinta-clara` | `#B9A8FF` | destaque sobre fundo escuro |
| `espuma` | `#F2F6FA` | superfícies alternativas, inputs, fundo do login |
| `borda` | `#D5DFEA` | bordas e divisórias |
| `texto-suave` | `#4A5D73` | rótulos e textos secundários |
| `receita` | `#187A4F` | receitas e saldo positivo |
| `receita-clara` | `#4ADE9A` | saldo positivo sobre fundo escuro |
| `despesa` | `#C93A3A` | despesas, saldo negativo, botão excluir |
| `despesa-clara` | `#FF7B7B` | saldo negativo sobre fundo escuro |
| `investimento` | `#2563A8` | investimentos |

Contrastes já conferidos: branco sobre `abismo` 16,97:1; branco sobre `tinta` 5,15:1; `texto-suave` sobre branco 6,76:1; `receita` 5,34:1, `despesa` 5,06:1 e `investimento` 6,12:1 sobre branco; `receita-clara` 9,86:1 e `despesa-clara` 6,76:1 sobre `abismo` (o card de saldo do Resumo é escuro).
Estados selecionados (página atual, mês escolhido, aba ativa) usam `tinta`.
Alternativa considerada: manter a família azul-acinzentada atual e só trocar o nome. Descartada porque o pedido é uma identidade nova e porque as duas famílias atuais brigam entre si.
Alternativa considerada: coral como cor da marca. Descartada porque ficaria perto demais do vermelho de despesas.

### 2. Mesmos valores para os gráficos em `src/theme/cores.ts`
O Recharts precisa de strings de cor, não de classes. `cores.ts` exporta os mesmos hex como constantes tipadas. Um teste lê `index.css` e confere que cada token de `cores.ts` tem o mesmo valor no `@theme`, para os dois nunca divergirem.
Alternativa: ler `getComputedStyle` das variáveis CSS em tempo de execução. Descartada porque jsdom não aplica o CSS do Tailwind e o teste ficaria frágil.

### 3. Logo como componente SVG `OctapodLogo`
O desenho é o ícone escolhido pelo Cauã em 20/12: `octapod-icone.svg` (polvo `tinta` com olhos e quatro tentáculos, sobre quadrado arredondado `abismo`, viewBox 64×64), guardado em `/mnt/project-files/marca/`. Ele já usa só cores da paleta. `OctapodLogo` reproduz esse SVG inline, sem o bloco `<metadata>` de proveniência, com `role="img"` e `aria-label="Octapod"`, tamanho por prop e cores vindas de `cores.ts`. Um componente `Marca` junta logo e nome e é usado no cabeçalho, no login e no cadastro. O mesmo arquivo, também sem o `<metadata>`, vira `public/favicon.svg`, referenciado no `index.html` como `/favicon.svg` (`type="image/svg+xml"`), que o Vite copia para o build.
O mascote com moeda (`octapod-mascote.svg`, mesma pasta) fica guardado como opção futura para a tela de login e não entra nesta change.
Alternativa: PNG (`octapod-icone-512.png`). Descartada: SVG escala sem perda e pode ser ajustado no código.

### 4. Nome em uma constante
`src/theme/marca.ts` exporta `NOME_MARCA = "Octapod"`, usada pelo componente `Marca`, pelo rodapé e pelo `document.title` das páginas quando houver. O `<title>` do `index.html` fica `Octapod`.

### 5. Fonte Sora guardada no projeto
O arquivo `sora-latin-wght-normal.woff2` (fonte variável, pesos 100 a 800, ~33 KB, cobre os acentos do português) fica versionado em `src/assets/fonts/`, junto com `OFL.txt` (licença SIL Open Font License 1.1, que permite redistribuir). `src/index.css` declara um `@font-face` apontando para ele com `font-display: swap`, e `--font-sans` no `@theme` usa `"Sora", system-ui, sans-serif`. O Vite inclui o arquivo no build, então o site publicado na Vercel serve a fonte do próprio domínio, sem chamada externa.
O arquivo vem do pacote `@fontsource-variable/sora` 5.3.1, baixado só uma vez para copiar o `.woff2`; o pacote não entra no `package.json`.
Alternativa: pacote `@fontsource-variable/sora` como dependência. Descartada a pedido do Cauã, para a fonte ficar dentro do repositório e não depender do `npm install`.
Alternativa: Google Fonts. Descartada por depender de servidor externo.
Alternativa: Inter. Descartada por ser genérica demais para uma marca nova.

### 6. Cor por tipo de lançamento em `src/theme/coresDoTipo.ts`
`grupoDoLancamento(tipo, finalidadeCategoria)` decide receita, despesa ou investimento. Um lançamento com tipo Investimento ou com categoria de investimento conta como investimento, a mesma regra que os totais do Resumo já usam. Com isso, as últimas transações do Resumo mostram "Investimento" em azul, e não mais "Saída".

### 7. Teste-guarda contra hex soltos e nome antigo
Um teste Vitest varre `src/**/*.ts(x)` (exceto testes) e falha se achar `#` seguido de 3 ou 6 dígitos hex em classes ou props, ou o texto "Controle Financeiro". `src/theme/cores.ts` é a única exceção permitida para hex.

### 8. Ordem da migração
Primeiro tokens, constantes e marca; depois o cabeçalho e o `index.html`; depois uma tela por vez. O teste-guarda entra por último, quando todas as telas já estiverem migradas, para o CI não ficar vermelho no meio do caminho.

## Risks / Trade-offs

- [Trocar ~220 cores à mão pode errar a cor semântica de algum valor] → o mapeamento antigo→novo fica listado em tasks.md, e os testes do Resumo conferem as classes de receita, despesa e saldo.
- [Testes atuais do Resumo podem procurar classes com hex antigos] → rodar `npm test` a cada tela migrada e ajustar o teste junto com a tela.
- [Fonte nova aumenta o download (~33 KB woff2)] → só o subconjunto latin, com `font-display: swap` para o texto aparecer antes da fonte carregar.
- [O roxo da marca pode não agradar] → como está em tokens, trocar é mudar um valor em `index.css` e em `cores.ts`.

## Migration Plan

Só front-end. Merge na `main` publica na Vercel automaticamente. Para voltar atrás, reverter o merge. Não há dado nem API envolvidos.

## Open Questions

- Tom exato do roxo pode ser ajustado depois de ver na tela, sem mudar specs nem tarefas.
- Usar o mascote com moeda no login fica para uma change futura, se o Cauã quiser.
