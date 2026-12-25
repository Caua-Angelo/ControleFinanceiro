# Proposal

## Why

O Resumo mostra quanto foi gasto no mês, mas não mostra com o quê. O card Orçamento só traz as categorias que têm limite, então a pessoa não vê qual parte dos gastos foi para cada categoria.

## What Changes

- Um card novo, "Gastos por categoria", na coluna lateral da Visão geral, entre "Evolução" e a fatura.
- Cada categoria com gasto no mês aparece com o nome, o valor, a % do total de despesas e uma barra, da maior para a menor.
- Aparecem as 5 maiores, e "Ver mais" mostra as outras.
- O card segue o Período e o olhinho.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: a coluna lateral ganha o card "Gastos por categoria".

## Impact

- **Front-End**: `Components/GastosPorCategoria.tsx` e `Utils/gastosPorCategoria.ts` (novos) e `Pages/index.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
