# Proposal

## Why

O card "Gastos por categoria" mostra quanto foi para cada categoria, mas não diz quais gastos formam aquele valor. Para descobrir, a pessoa precisa ir à aba Transações e filtrar.

## What Changes

- Cada categoria do card vira um botão que abre um modal com os gastos dela no Período.
- O modal mostra o total, a quantidade e a % da categoria, e uma lista com a descrição, a data, o cartão ou a parcela, e o valor de cada gasto, do maior para o menor.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: o card "Gastos por categoria" passa a abrir os gastos de cada categoria.

## Impact

- **Front-End**: `Components/ModalGastosCategoria.tsx` e `Utils/usePainelModal.ts` (novos), `Components/GastosPorCategoria.tsx`, `Components/ModalEvolucao.tsx` e `Utils/orcamento.ts`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
