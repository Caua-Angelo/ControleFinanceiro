# Proposal

## Why

A Visão geral repete o que já está em outros lugares. A aba Transações mostra todas as transações, com busca, e o calendário mostra o que entrou em cada dia. A aba Cartões mostra a fatura completa, e o calendário mostra o dia de pagar.

## What Changes

- O card "Últimas transações" deixa de existir.
- O card da fatura sai da Visão geral. A aba Cartões não muda.
- O card "Metas" vai para a coluna lateral, abaixo de "Gastos por categoria", para não sobrar um vazio à direita.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: cards da coluna lateral e lugar do card "Metas".
- `fatura-cartao`: a fatura deixa de aparecer num card da Visão geral.
- `resumo-filtro-mensal`: saem as menções às últimas transações.
- `layout-telas`: sai o requisito do layout antigo do Resumo.

## Impact

- **Front-End**: `Pages/index.tsx`. Saem `Components/ResumoFatura.tsx`, `Components/UltimasTransacoes.tsx` e `nomesDasCompras`, de `Utils/resumo.ts`, que só eles usavam.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
