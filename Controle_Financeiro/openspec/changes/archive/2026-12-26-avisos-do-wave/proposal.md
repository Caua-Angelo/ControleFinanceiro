# Proposal

## Why

A extensão WAVE aponta 4 erros de contraste e 29 alertas na Visão geral, e o Cauã pediu para resolver todos:

- 4 contrastes muito baixos: o texto escondido "dez: R$ …" dentro da última barrinha de cada mini gráfico dos totais. Ninguém vê esse texto, que só serve ao leitor de tela, mas o WAVE mede a cor dele sobre a barrinha.
- 24 títulos repetidos: em cada barrinha, a dica ao passar o mouse é igual ao texto escondido.
- 4 possíveis títulos: o valor grande de cada total é um parágrafo com cara de título.
- 1 letra muito pequena: o "%" no medidor da meta tem 9,9px.

## What Changes

- Cada barrinha passa a ter o mês e o valor num rótulo para o leitor de tela, em vez de um texto escondido. A dica ao passar o mouse continua.
- O valor de cada total deixa de ser um parágrafo no código. A aparência não muda.
- O "%" do medidor das metas passa para 11px.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: como o histórico dos totais informa cada mês ao leitor de tela.
- `layout-telas`: a Visão geral fica sem as causas desses erros e alertas.

## Impact

- **Front-End**: `FaixaTotais.tsx` e `CardMetas.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
