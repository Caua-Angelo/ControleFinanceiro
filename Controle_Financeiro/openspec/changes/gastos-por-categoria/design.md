# Design

## Context

- `despesasDoPeriodo` já devolve as despesas do mês com a categoria de cada uma. O total de Despesas e o Orçamento usam essa lista.
- São 20 categorias fixas de despesa.

## Goals / Non-Goals

**Goals:**
- Mostrar a % dos gastos do mês que foi para cada categoria.

**Non-Goals:**
- Comparar com outros meses, ou abrir os lançamentos de uma categoria.
- Mostrar receitas e investimentos por categoria.

## Decisions

1. **Barras, e não pizza.** Escolha do Cauã, com as três prévias na mão. Com até 20 categorias, as fatias pequenas ficariam ilegíveis.
2. **Usar a mesma lista do total de Despesas**, para a soma das categorias nunca discordar dele.
3. **A barra vai de 0 a 100% do total**, e não da maior categoria, para o tamanho dela combinar com a %.
4. **Uma cor só.** O nome já identifica a categoria, e verde, amarelo e vermelho têm outro sentido no Orçamento.
5. **O filtro de tipo não muda o card**, igual ao Orçamento.
6. **Abaixo de 1% aparece "<1%"**, para uma categoria com gasto não mostrar 0%.

## Risks / Trade-offs

- [As % são arredondadas e a soma pode dar 99% ou 101%] → o valor em reais ao lado é exato.
- [O card busca as categorias por conta própria, uma consulta a mais ao abrir a tela] → a lista é pequena, e assim uma falha nela não derruba o resto da página.
