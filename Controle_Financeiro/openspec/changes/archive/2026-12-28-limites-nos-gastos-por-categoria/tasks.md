# Tasks

## 1. Gastos por categoria

- [x] 1.1 Mostrar o risco, a cor e o texto do limite em cada categoria, com quem passou sempre à vista e as categorias sem gasto no fim. Verificação: `src/Components/GastosPorCategoria.test.tsx`.
- [x] 1.2 Tratar limite em % sem receita, receita do mês anterior, "Todos os meses", olhinho fechado e falha ao carregar os limites. Verificação: `src/Components/GastosPorCategoria.test.tsx`.

## 2. Visão geral

- [x] 2.1 Tirar o card "Limites de gasto" e passar os limites para "Gastos por categoria". Verificação: `src/Pages/index.abas.test.tsx`.
- [x] 2.2 Manter os testes da janela de limites, agora em arquivo próprio. Verificação: `src/Components/ModalLimites.test.tsx`.

## 3. Conferência

- [x] 3.1 Rodar lint, testes, build e Lighthouse (este no CI), e passar o WAVE na Visão geral e na janela de limites, nos modos claro e escuro.
