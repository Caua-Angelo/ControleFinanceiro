# Visão geral sem números repetidos

## Why
O card "Evolução" repete, para o mês escolhido, cinco números que já estão no card "Resumo": despesas, receitas, investimentos, % da receita gasto e quanto sobrou. As barrinhas ao lado dos totais também repetem a linha dos gastos.

## What Changes
- Receitas, Despesas, Investimentos e Saldo final ficam menores, juntos à esquerda, logo abaixo do título e da contagem de lançamentos, em cima da barra da receita.
- Saem as barrinhas de 6 meses e as comparações com o mês anterior ("R$ 649,18 a menos que nov").
- A frase do limite passa para cima da barra.
- A linha dos gastos por mês entra no card "Resumo", à direita dos totais, com o valor de cada mês em cima do ponto. No celular, fica embaixo dos totais.
- O card "Evolução" sai da coluna lateral. "Gastos por categoria" e "Metas" sobem.
- Continuam iguais: 3m/6m/12m, escolher o mês pela linha, o gráfico expandido, a barra, o limite e os botões.

## Capabilities

### Modified Capabilities
- `resumo-calendario-abas`: totais, linha dos gastos e coluna lateral da Visão geral.

## Impact
- Só o site: `FaixaTotais.tsx`, `LinhaDosGastos.tsx` (no lugar de `MiniEvolucao.tsx`), `index.tsx` e os testes deles. Sem mudança na API nem no banco.
- Receitas, investimentos e % da receita gasto dos outros meses continuam no gráfico expandido.
