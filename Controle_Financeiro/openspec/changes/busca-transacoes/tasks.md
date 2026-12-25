# Tasks

## 1. Regra da busca

- [x] 1.1 Criar `Utils/busca.ts`, que compara descrição (sem acento, palavras em qualquer ordem) e valor. Verificação: `Utils/busca.test.ts`.

## 2. Tela

- [x] 2.1 Trocar o filtro de descrição pelo campo "Buscar" em `Components/GestaoTransacoes.tsx`, com transações e compras parceladas. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 2.2 Buscar em todos os meses, com o seletor para ficar só no mês, sem mudar o Período. Verificação: `Components/GestaoTransacoes.test.tsx` (outro mês, só o mês, apagar a busca, página volta à primeira).
- [x] 2.3 Mostrar a soma por tipo, respeitando o olhinho e a regra das parcelas. Verificação: `Components/GestaoTransacoes.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela de 360px a 1440px.
