# Tasks

Resultado da aplicação (21/12/2026, com a caixinha do mês na Evolução e no mini card da Visão geral, mais os ajustes do celular e as setas de mês): 241 testes Vitest em 39 arquivos passando, `npm run lint` e `npm run build` sem erros. Conferido no localhost a 1440px e 390px com dados de exemplo servidos por um mock local (nenhum dado real). Prints em `C:\ControleFinanceiro\prints\resumo-calendario-*.png` e `resumo-aba-*.png`.

## 1. Lógica do calendário

- [x] 1.1 Criar `src/Utils/calendario.ts` com `semanasDoMes`, `lancamentosDoMes`, `filtrarLancamentos`, `agruparPorDia` e `etiquetasDoDia` (decisões 2 e 3). Verificar com `src/Utils/calendario.test.ts`: novembro/2026 começa no domingo e tem 30 dias, dezembro/2026 tem posições vazias antes do dia 1, agrupamento por dia, investimento como `investimento`, despesa com cartão como `cartao`, compra parcelada no dia da compra, filtros e "+N".
- [x] 1.2 `useTelaPequena` aceita a consulta de mídia (decisão 6). Verificar com `src/Utils/useTelaPequena.test.ts`.

## 2. Componentes

- [x] 2.1 `src/Components/AbasResumo.tsx` com tablist, setas, Home e End (decisão 1). Verificar com `src/Components/AbasResumo.test.tsx`.
- [x] 2.2 `src/Components/CalendarioMes.tsx` com grade, etiquetas, "+N", chips, dia selecionado, hoje e modo lista (decisões 4 a 6). Verificar com `src/Components/CalendarioMes.test.tsx`.
- [x] 2.3 `src/Components/FaixaTotais.tsx` com percentual e grade 2x2 no celular. Verificar com `src/Components/FaixaTotais.test.tsx`.
- [x] 2.4 `src/Components/MiniEvolucao.tsx`, `src/Components/ResumoFatura.tsx` e `src/Components/UltimasTransacoes.tsx` (decisão 7). Verificar com `src/Components/ColunaLateral.test.tsx`.
- [x] 2.5 Extrair `CardEvolucao`, `CardFatura` e `ListaTransacoes` de `index.tsx` (decisão 8). Verificar com `src/Pages/index.test.tsx` e `src/Pages/index.grafico.test.tsx` passando nas abas Evolução e Cartões.

## 3. Navbar e Resumo

- [x] 3.1 Navbar só com logo, Categorias e Sair no computador e no celular. Verificar com `src/Components/layout.test.tsx`.
- [x] 3.2 Resumo com barra de abas, `?aba=`, painéis e botões "Gerenciar" (decisões 1, 9 e 10). Verificar com `src/Pages/index.abas.test.tsx`: abas pela URL e teclado, total da aba Cartões, Visão geral com totais, calendário e coluna lateral, "Ver todas" abre Transações, Gerenciar leva às rotas, lista por dia no celular.
- [x] 3.3 Atualizar `src/Pages/index.test.tsx` e `src/Pages/index.grafico.test.tsx` para abrir a aba certa. Verificar com os próprios arquivos passando.
- [x] 3.5 Caixinha com os dados do mês ao clicar num mês do gráfico na aba Evolução, no lugar da linha de texto (decisão 11). Verificar com `src/Pages/index.test.tsx` (abre com Enter em dezembro, mostra Receitas, Despesas, Investimentos e 13%, fica dentro de `area-evolucao` e fora da rolagem, fecha com Esc, com "Fechar" e clicando fora; abril/2027 sem lançamento não abre), `src/Pages/index.grafico.test.tsx` (o clique do mouse em novembro abre a caixinha de novembro) e `src/Components/CustomTooltip.test.tsx` (`DadosDoMes` mostra os quatro dados).
- [x] 3.6 Caixinha do mês também no mini card de Evolução da Visão geral, com a caixinha extraída para `src/Components/CaixaDoMes.tsx` (decisão 12). Verificar com `src/Components/CaixaDoMes.test.tsx` (quatro dados, foco no X, fecha pelo X, Esc e clique fora, não fecha com clique dentro), `src/Components/ColunaLateral.test.tsx` (clique e Enter abrem dentro do mini card com 47%, fecha com Esc, X e clique fora, mês indisponível não abre) e `src/Pages/index.abas.test.tsx` (clicar em novembro no mini card muda o Período e abre a caixinha de novembro).
- [x] 3.7 Ajustes da conferência no celular (decisão 13): `alvo-toque` em `src/index.css` e nos botões pequenos, mini gráfico sem rolagem, `src/Components/TickEixoMoeda.tsx` nos eixos da Evolução e da Fatura e título da Fatura sem "De". Verificar com `src/test/celular.test.tsx` (utilidade com 40px, botões da Visão geral, paginação e cadastro com `alvo-toque`, meses do mini gráfico com `flex-1`/`self-stretch` e sem rolagem, rótulo do eixo num `<text>` só), `src/Components/layout.test.tsx` (botão do menu), `src/Pages/index.test.tsx` (períodos da Evolução) e `src/Pages/index.abas.test.tsx` (botões da aba Cartões e título "Novembro de 2026" com `first-letter:uppercase`).
- [x] 3.8 Setas ‹ › de mês anterior e próximo no `src/Components/MonthPicker.tsx` (decisão 14). Verificar com `src/Components/MonthPicker.test.tsx` (volta e avança virando o ano, dezembro → janeiro, › desabilitada no limite com a dica, ‹ sem limite, as duas desabilitadas em "Todos os meses", `alvo-toque` e posição dos dois lados do seletor).
- [x] 3.4 `npm run lint`, `npm test` e `npm run build` sem erros; conferir no localhost a 1440px e 390px (complemento manual) com prints em `C:\ControleFinanceiro\prints\`.
