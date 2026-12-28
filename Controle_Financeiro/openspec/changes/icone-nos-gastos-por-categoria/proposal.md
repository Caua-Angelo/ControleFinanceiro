# Ícone da categoria nos gastos por categoria

## Why

No card "Gastos por categoria" da Visão geral, as categorias são só texto e barras iguais. O ícone já aparece na aba "Análise" e na fatura do cartão, mas falta neste card e na janela que ele abre.

## What Changes

- Cada categoria do card ganha, à esquerda, o ícone dela num círculo, igual ao do extrato do cartão.
- Vale também para as categorias de "Ver mais", no computador e no celular, nos modos claro e escuro.
- A janela que abre ao clicar numa categoria mostra o mesmo ícone ao lado do título. Ela também é usada na aba "Análise", então o ícone aparece nas duas.
- O nome, o valor, a %, a barra e o clique que abre os gastos continuam como estão.

Fora desta mudança: ícone em outras listas.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: cada categoria do card "Gastos por categoria" mostra o ícone dela, e a janela de gastos da categoria também.

## Impact

Só o site: `src/Components/GastosPorCategoria.tsx` e `src/Components/ModalGastosCategoria.tsx`, com o componente `IconeCategoria` que já existe. Sem mudança na API nem script no banco.
