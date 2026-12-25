# Proposal

## Why

O card de totais da Visão geral mostra quatro números soltos. A pessoa precisa fazer a conta para saber para onde foi a receita, e não vê se o mês está melhor ou pior que o anterior.

## What Changes

- Uma barra que divide a receita do mês entre o que foi gasto, o que foi investido e o que sobrou, com a % de cada parte.
- Cada total ganha um gráfico pequeno dos últimos 6 meses e a diferença para o mês anterior.
- Se as saídas passam da receita, a barra fica toda com os gastos e investimentos, e o card avisa quanto passou.
- O título passa a dizer o mês, e Receitas troca o verde pelo azul-escuro, porque na barra o verde é o que sobrou.
- O saldo deixa o bloco escuro. No celular os totais ficam um embaixo do outro.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: a faixa de totais ganha a barra da receita, o histórico e a comparação com o mês anterior.
- `ocultar-valores`: regra da barra e do histórico com os valores escondidos.
- `identidade-visual`: cor de Receitas no card de totais.

## Impact

- **Front-End**: `Components/FaixaTotais.tsx`, `Utils/historicoTotais.ts` (novo) e `Pages/index.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
