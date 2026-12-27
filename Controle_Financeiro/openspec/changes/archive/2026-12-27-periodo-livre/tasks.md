# Tasks

## 1. Escolha do período

- [x] 1.1 Criar as contas de período da Análise, dos Investimentos, da linha e das faturas. Verificação: `src/Utils/periodoEvolucao.test.ts`.
- [x] 1.2 Criar o botão que abre o painel com De, Até e atalhos, com teclado, Esc e clique fora. Verificação: `src/Components/SeletorPeriodo.test.tsx`.

## 2. Telas

- [x] 2.1 Análise com período livre e aviso do mês atual. Verificação: `src/Utils/analise.test.ts` e `src/Components/AnaliseGastos.test.tsx`.
- [x] 2.2 Investimentos com período livre, só no passado, só no futuro ou nos dois. Verificação: `src/Utils/proventos.test.ts`, `src/Components/ProventosEmArea.test.tsx` e `src/Components/AbaInvestimentos.test.tsx`.
- [x] 2.3 Linha dos gastos com período livre. Verificação: `src/Components/LinhaDosGastos.test.tsx`.
- [x] 2.4 Gráfico de faturas com período próprio. Verificação: `src/Pages/index.grafico.test.tsx`.
- [x] 2.5 Ligar tudo na página do Resumo. Verificação: `src/Pages/index.abas.test.tsx`.

## 3. Conferência

- [x] 3.1 Incluir um período longo na conferência de números sobrepostos. Verificação: `ferramentas/lighthouse/sobreposicao.ts` no CI.
- [x] 3.2 Rodar lint, testes, build e Lighthouse, e passar o WAVE nas telas tocadas, nos modos claro e escuro.
