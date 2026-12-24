# Proposal

## Why

A tela "Editar Compra Parcelada" não mostra a categoria. Quem lançou uma compra parcelada na categoria errada só consegue corrigir excluindo e lançando de novo.

## What Changes

- A tela de editar compra parcelada passa a ter o campo Categoria, já preenchido com a categoria atual e só com categorias de despesa.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `lancamentos`: nova regra para a categoria na edição da compra parcelada.

## Impact

- **Front-End**: só `Components/GestaoTransacoes.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. A API já recebe a categoria na edição. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
