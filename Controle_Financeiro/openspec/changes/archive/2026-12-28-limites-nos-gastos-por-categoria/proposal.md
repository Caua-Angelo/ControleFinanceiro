# Limites dentro de Gastos por categoria

## Why

O card "Limites de gasto", abaixo do calendário, repete os mesmos gastos que "Gastos por categoria" já mostra, só que comparados com um limite. O Cauã questionou a utilidade dele e aprovou a prévia com os dois juntos em 28/12/2026.

## What Changes

- Cada categoria com limite ganha, em "Gastos por categoria", um risco na barra e o texto com o limite e quanto resta ou passou. A barra fica vermelha quando passa do limite.
- Quem passou do limite aparece sempre, mesmo fora das 5 maiores. Categoria com limite e sem gasto aparece no fim da lista.
- Com limites no mês, a barra cheia vale o maior gasto ou limite, para o risco caber. A % escrita continua sendo a parte do total de gastos. Sem limites, a barra continua como hoje.
- O card "Limites de gasto" sai da Visão geral.

Continuam iguais: o limite do total e o botão "Definir limites", no Resumo do mês; a janela de limites; o card "Metas"; e a receita usada nos limites em %.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: sai o card de limites, e "Gastos por categoria" passa a mostrar os limites.
- `orcamento-categoria`: os limites definidos aparecem em "Gastos por categoria".

## Impact

Só o site: `GastosPorCategoria.tsx` e `Pages/index.tsx`; `CardOrcamento.tsx` é apagado. Sem mudança na API nem script no banco.
