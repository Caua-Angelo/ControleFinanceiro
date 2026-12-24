# Proposal

## Why

A dica do gráfico de evolução mostra receitas, despesas, investimentos e o % da receita gasto, mas não diz quanto dinheiro sobrou no mês depois de gastar e investir. A pessoa precisa fazer essa conta de cabeça.

## What Changes

- Uma linha nova, "Sobrou no mês", abaixo de "% da receita gasto": receitas menos despesas menos investimentos.
- O "% da receita gasto" não muda: continua comparando só despesas com receitas.
- Vale nos quatro lugares que mostram os dados do mês: a dica e a caixinha do mini card, e a dica e a caixinha do gráfico grande.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: os dados do mês passam a incluir quanto sobrou.

## Impact

- **Front-End**: `Components/CustomTooltip.tsx` (`DadosDoMes`) e uma função nova em `Utils/barraReceita.ts`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
