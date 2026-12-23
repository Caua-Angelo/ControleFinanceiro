# Design

## Context

- A fatura é calculada no front-end, em dois lugares de `Pages/index.tsx`: um para o mês escolhido e outro para o gráfico. Os dois descartam a parcela paga.
- Só a parcela tem a marca de paga. A compra à vista no cartão não tem, e sempre conta na fatura.

## Goals / Non-Goals

**Goals:**
- O total da fatura de um mês não muda quando a pessoa marca uma parcela como paga.

**Non-Goals:**
- Botão para marcar a fatura inteira como paga.
- Marcar compra à vista como paga.

## Decisions

1. **Somar tudo e mostrar o pago à parte.** Alternativa descartada: um botão para incluir ou não as pagas, que deixaria dois totais possíveis para o mesmo mês.
2. **O texto diz "em parcelas já pagas", e não "falta pagar".** Como a compra à vista não tem marca de paga, um valor "falta pagar" ficaria errado depois que a fatura fosse quitada.
3. **Uma função só** para o mês escolhido e para o gráfico, em `Utils/fatura.ts`, para os dois nunca discordarem.
4. **Textos vazios** deixam de dizer "compra pendente" e passam a dizer que não há compras no mês.

## Risks / Trade-offs

- [Totais de meses antigos aumentam] → é a correção pedida; eles passam a mostrar o valor cheio da fatura.
