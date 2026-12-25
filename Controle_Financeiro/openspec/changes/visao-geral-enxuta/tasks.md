# Tasks

## 1. Tela

- [x] 1.1 Tirar os cards da fatura e das últimas transações da Visão geral e pôr "Metas" na coluna lateral. Verificação: `Pages/index.abas.test.tsx` (ordem dos cards e fatura na aba Cartões) e `Pages/index.novaTransacao.test.tsx` (transação nova no calendário).
- [x] 1.2 Apagar `ResumoFatura`, `UltimasTransacoes` e `nomesDasCompras`, com os testes que eram só deles. Verificação: `Components/ColunaLateral.test.tsx`, `Components/ocultarValores.test.tsx`, `test/celular.test.tsx` e `Utils/resumo.test.ts`.

## 2. Conferência geral

- [x] 2.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
