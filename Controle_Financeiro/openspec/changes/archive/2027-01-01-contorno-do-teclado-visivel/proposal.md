# Proposal

## Why

Quem usa a tecla Tab precisa ver em que botão está. Na barra do mês e dos filtros da Visão geral, o contorno é um roxo transparente sobre azul-escuro, com contraste perto de 1,4:1. O recomendado para contorno é 3:1. O WAVE e o Lighthouse não medem isso; o teste da skill Hallmark mostrou.

## What Changes

- O contorno roxo dos botões, links e abas deixa de ser transparente, em todo o site. No modo claro, usa o roxo da marca. No modo escuro e nas áreas de fundo escuro, usa o lilás que as barras já usam.
- A cor passa a vir de um lugar só, na paleta.
- Nos botões de fundo roxo e nas chaves de liga e desliga, um espaço fino separa o contorno do botão.
- O contorno continua aparecendo só para quem navega pelo teclado. Com o mouse ou o toque, nada muda.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `identidade-visual`: contraste do contorno do teclado.

## Impact

- **Front-End**: `src/index.css` e as classes `focus-visible:ring-tinta/…` das telas.
- **Back-End e banco**: nada muda.

## Fora do escopo

- Campos de texto e listas, que já mudam a cor da borda ao receber o foco.
- Contornos brancos sobre fundo escuro e os do próprio navegador.
