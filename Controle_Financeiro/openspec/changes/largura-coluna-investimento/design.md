# Design

## Context

- O gráfico grande já usa barras da mesma largura.
- Em 12 meses o mini gráfico mostra até 16 meses num card estreito, sem rolagem.

## Goals / Non-Goals

**Goals:**
- Colunas da mesma largura no mini gráfico, sem cortar nenhum mês a partir de 360px.

**Non-Goals:**
- Mudar o gráfico grande, as cores, a dica ou os cálculos.

## Decisions

1. **Investimento em coluna separada.** Alternativa: empilhar despesa e investimento numa coluna ao lado da receita, o que mostra a sobra pela diferença de altura, mas faz investir parecer gasto e obriga a mudar também o gráfico grande.
2. **Uma só constante de largura para as duas colunas**, para elas não voltarem a ficar diferentes.

## Risks / Trade-offs

- [Em 12 meses no celular as colunas ficam finas] → 6px cada uma, ainda visíveis e com os 16 meses na tela.
