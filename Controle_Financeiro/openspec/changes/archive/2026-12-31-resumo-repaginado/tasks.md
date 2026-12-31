# Tasks

## 1. Topo e filtros

- [x] 1.1 Menu com as iniciais (Perfil, Versão, Sair) e olhinho no cabeçalho, com as abas na mesma linha a partir de 1280px. Verificação: `src/Components/layout.test.tsx`, `src/Components/MenuSuspenso.test.tsx`.
- [x] 1.2 Faixa do mês no conteúdo, presa ao rolar. Verificação: `src/Components/FaixaDoMes.test.tsx`, `src/Pages/index.abas.test.tsx`.
- [x] 1.3 Filtro de tipo único, com Cartão só na Visão geral, e o × que limpa. Verificação: `src/Components/FiltroDeTipo.test.tsx`, `src/Pages/index.test.tsx`, `src/Pages/index.abas.test.tsx`.

## 2. Visual

- [x] 2.1 Cores novas do fundo, dos totais no modo escuro e do trilho das barras. Verificação: `src/theme/cores.test.ts`, `src/theme/contraste.test.ts`.
- [x] 2.2 Cards das telas logadas sem borda e ondas mais discretas. Verificação: `src/test/cardsSemBorda.test.ts`, `src/Components/layout.test.tsx`.

## 3. Visão geral

- [x] 3.1 Quatro cards de totais e o card "Para onde foi a receita", com barra fina e legenda. Verificação: `src/Components/FaixaTotais.test.tsx`, `src/Components/ocultarValores.test.tsx`.
- [x] 3.2 Grade 70/30 e menu ⋯ com exportar e imposto de renda. Verificação: `src/Pages/index.abas.test.tsx`.
- [x] 3.3 "Gastos por mês" em roxo, mais alto, na coluna lateral. Verificação: `src/Components/LinhaDosGastos.test.tsx`.
- [x] 3.4 Calendário sem caixas, com centavos, uma cor por tipo e a janela do dia no "+N". Verificação: `src/Components/CalendarioMes.test.tsx`, `src/Utils/calendario.test.ts`.
- [x] 3.5 Barras de 12px em categorias e metas, e aviso de sobra mais leve. Verificação: `src/Components/GastosPorCategoria.test.tsx`, `src/Components/CardMetas.test.tsx`.

## 4. Conferência

- [x] 4.1 Rodar lint, testes e build.
- [x] 4.2 Passar o Lighthouse e o WAVE nas telas tocadas, nos modos claro e escuro.
