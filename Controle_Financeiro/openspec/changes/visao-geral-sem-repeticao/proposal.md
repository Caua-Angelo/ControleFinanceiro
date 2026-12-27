# Visão geral sem números repetidos

## Why
O card "Evolução" repete, para o mês escolhido, cinco números que já estão no card "Resumo": despesas, receitas, investimentos, % da receita gasto e quanto sobrou.

## What Changes
- O card passa a se chamar "Gastos por mês" e perde o número grande e os quatro números de baixo.
- No lugar entra uma frase com o que o Resumo não diz: qual foi o mês com mais gastos do período.
- Ao passar o mouse ou arrastar o dedo até outro mês, a frase dá lugar aos gastos e à sobra daquele mês.
- Continuam iguais: a linha, 3m/6m/12m, a escolha do mês, o gráfico expandido e o card "Resumo".

## Capabilities

### Modified Capabilities
- `resumo-calendario-abas`: conteúdo do card dos gastos por mês na coluna lateral.

## Impact
- Só o site: `MiniEvolucao.tsx` e os testes dele. Sem mudança na API nem no banco.
- Receitas, investimentos e % da receita gasto de outro mês continuam no gráfico expandido.
