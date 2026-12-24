# Design

## Context

- As dicas e as caixinhas usam o mesmo componente, `DadosDoMes`.
- O "Saldo final" da faixa de totais já é receitas menos despesas menos investimentos.

## Goals / Non-Goals

**Goals:**
- Mostrar quanto sobrou no mês, com a mesma conta do "Saldo final".

**Non-Goals:**
- Mudar o "% da receita gasto", as barras ou as cores do gráfico.
- Somar o que sobrou nos meses anteriores.

## Decisions

1. **Uma linha só, "Sobrou no mês".** Despesas e investimentos já aparecem separados logo acima, então a soma dos dois seria uma linha a mais sem informação nova.
2. **O valor é calculado dentro de `DadosDoMes`**, para os quatro lugares nunca discordarem.
3. **Valor negativo aparece com o sinal de menos e em vermelho.** Com os valores escondidos, a cor fica neutra para não entregar o resultado.
4. **Arredondar para centavos**, para a soma de decimais não virar "-R$ 0,00".

## Risks / Trade-offs

- [Com o filtro de tipo ligado, só o tipo filtrado entra na conta] → é o mesmo comportamento do "Saldo final".
