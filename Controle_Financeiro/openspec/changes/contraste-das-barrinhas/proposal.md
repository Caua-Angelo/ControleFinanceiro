# Proposal

## Why

A extensão WAVE aponta 4 erros de contraste muito baixo na Visão geral. Eles vêm do texto escondido "dez: R$ …" dentro da última barrinha de cada mini gráfico dos totais. Ninguém vê esse texto, que só serve ao leitor de tela, mas o WAVE mede a cor dele sobre a barrinha. O Cauã pediu para zerar esses erros.

## What Changes

- Cada barrinha passa a ter o mês e o valor num rótulo para o leitor de tela, em vez de um texto escondido.
- Nada muda no que aparece na tela, na dica ao passar o mouse nem no olhinho.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: como o histórico dos totais informa cada mês ao leitor de tela.

## Impact

- **Front-End**: `FaixaTotais.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
