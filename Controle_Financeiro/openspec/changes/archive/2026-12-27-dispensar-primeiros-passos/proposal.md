# Dispensar os primeiros passos

## Why

O card "Primeiros passos" aparece na Visão geral toda vez que a pessoa entra, em qualquer dia, até ela fazer o primeiro lançamento. Quem já viu o guia não tem como fechá-lo.

## What Changes

- O card ganha o botão "Dispensar". Depois do clique, ele some e não volta para aquela conta naquele navegador, mesmo sem lançamentos.
- Quem não clica continua vendo o guia até o primeiro lançamento, como hoje.
- Com o guia dispensado, a conta vazia volta a mostrar "Não há lançamentos para os filtros selecionados.".

Só o site muda. Não há mudança na API nem script no Supabase.

## Capabilities

### Modified Capabilities

- `primeiros-passos`: o card pode ser dispensado.

## Impact

- `Components/PrimeirosPassos.tsx`, `Pages/index.tsx` e os testes deles.
