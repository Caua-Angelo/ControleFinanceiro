# Tasks

## 1. Conta dos proventos

- [ ] 1.1 Somar recebidos e a receber por mês, os totais e os próximos pagamentos. Verificação: `src/Utils/proventos.test.ts`.

## 2. Painel do topo

- [ ] 2.1 Criar o gráfico de barras com a lista de pagamentos, uso pelo teclado, leitor de tela e olhinho. Verificação: `src/Components/ProventosPorMes.test.tsx`.
- [ ] 2.2 Pôr o botão no painel, com "Gastos e investimentos" aberto primeiro e sem botão para quem não tem provento. Verificação: `src/Components/AnaliseGastos.test.tsx`.

## 3. Conferência

- [ ] 3.1 Incluir proventos nos dados de exemplo e na checagem de números sobrepostos do CI. Verificação: `ferramentas/lighthouse/apiFicticia.test.ts` e `ferramentas/lighthouse/sobreposicao.test.ts`.
- [ ] 3.2 Atualizar o `README.md`, se ele descrever o painel. Verificação: `ferramentas/readme.test.ts`.
- [ ] 3.3 Rodar lint, testes, build e Lighthouse, e passar o WAVE na Análise com "Proventos" aberto, nos modos claro e escuro.
