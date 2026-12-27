# Período livre nas telas com datas

## Why

A Análise, os Investimentos e a linha "Gastos por mês" só deixam ver 3, 6 ou 12 meses. O Cauã quer escolher o tempo que quiser. Hoje isso só existe no gráfico de evolução expandido.

## What Changes

- Um botão com o período escolhido, como "jun/26 a nov/26", entra no lugar dos botões 3, 6 e 12 meses. Ele abre um painel com "De", "Até" e os atalhos 3m, 6m, 12m, 24m e Tudo.
- O botão aparece em quatro lugares, cada um com o próprio período:
  - aba "Análise";
  - aba "Investimentos", que também aceita meses futuros, por causa dos proventos a receber;
  - linha "Gastos por mês" da Visão geral;
  - gráfico "Fatura total por mês" da aba "Cartões", que hoje segue escondido o período da linha.
- Na Análise, os atalhos continuam só com meses completos. Quem quiser pode escolher o mês atual em "Até", e a tela avisa que ele ainda não acabou.
- "No que você investe" passa a somar o período escolhido até hoje, inclusive o mês atual, e diz de quando a quando.
- Com muitos meses, os gráficos mostram só os nomes de mês que cabem, com o ano.

Todas as telas continuam abrindo em 6 meses.

Fora desta mudança: a projeção de dividendos, que já aceita de 1 a 40 anos; o gráfico expandido, que já é livre; os arquivos exportados, por mês ou ano; o imposto de renda, que é sempre de um ano; e guardar o período para a próxima visita.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `analise-habitos`: período livre e aviso do mês atual.
- `investimentos`: período livre, com meses futuros.
- `resumo-calendario-abas`: botão de período nas abas e na linha dos gastos.
- `fatura-cartao`: período próprio do gráfico de faturas.
- `qualidade-do-site`: a conferência de números sobrepostos inclui um período longo.

## Impact

- **Site**: um componente novo de período, `periodoEvolucao.ts`, `analise.ts`, `proventos.ts`, a página do Resumo e os quatro gráficos.
- **API, banco e pacotes**: nenhuma mudança.
