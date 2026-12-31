# Próximo mês em "Gastos por mês"

## Why

O gráfico "Gastos por mês" abre com os últimos 6 meses e para no atual. Para ver quanto já está comprometido no mês que vem, é preciso escolher esse mês ou mudar o período.

## What Changes

- O gráfico abre com os últimos 6 meses mais o próximo. O mês escolhido e os totais da tela não mudam.
- O próximo mês aparece quando já tem algum lançamento, como uma parcela. É a regra que o site já usa para meses futuros.
- Os atalhos 3m, 6m, 12m, 24m e "Tudo" desse gráfico também incluem o próximo mês.

Fora desta mudança: o período do gráfico expandido, das faturas, da Análise e dos Investimentos.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: o período de abertura e os atalhos de "Gastos por mês" incluem o próximo mês.

## Impact

Só o site: `src/Utils/periodoEvolucao.ts` e `src/Pages/index.tsx`. Sem mudança na API nem script no banco.
