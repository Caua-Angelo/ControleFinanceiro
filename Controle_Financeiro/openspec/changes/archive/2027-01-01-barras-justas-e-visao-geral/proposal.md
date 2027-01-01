# Proposal

## Why

O teste da skill Impeccable na Visão geral mostrou 5 pontos que confundem ou repetem informação. O principal é a barra de "Gastos por categoria": com limites definidos, a maior categoria enche a barra mesmo sendo, por exemplo, 38% dos gastos. O Cauã quer que a categoria com 20% dos gastos ocupe 20% da barra, e que todas juntas deem 100%.

## What Changes

1. **Barras de Gastos por categoria:** a barra inteira vale o total de gastos do mês, com ou sem limites. Cada categoria ocupa a parte dela, e a soma de todas, inclusive as de "Ver mais", dá 100%. O risco do limite usa a mesma medida. Limite maior que o total de gastos do mês fica sem risco, e o texto com o valor continua.
2. **Frase do limite:** quando a conta usa a receita do mês anterior, a frase diz de qual mês, como "30% da receita de dez". O "i" continua.
3. **Botões da Nova transação:** "Salvar transação" passa a ter a mesma letra e os mesmos cantos de "Salvar e adicionar outra".
4. **Título do calendário:** sai a frase "Seu mês, dia a dia", que repete o título.
5. **"Previsto" uma vez por dia:** a etiqueta vai para o lado da data, e não em cada transação. Vale para a lista do celular e para a lista do dia escolhido.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `resumo-calendario-abas`: tamanho das barras e risco do limite, mês da receita na frase, título do calendário e lugar da etiqueta "Previsto".
- `lancamentos`: botões de salvar com o mesmo desenho.

## Impact

- **Front-End**: `GastosPorCategoria.tsx`, `FaixaTotais.tsx`, `ModalNovaTransacao.tsx` e `CalendarioMes.tsx`, em `src/Components`.
- **Back-End e banco**: nada muda.

## Fora do escopo

- A porcentagem escrita continua arredondada, então a soma dos números escritos pode dar 99% ou 101%. O tamanho das barras usa o valor exato.
- Os títulos em degradê, que a skill reprova e o Cauã escolheu.
- A etiqueta "Previsto" na aba Transações e no extrato do cartão.
