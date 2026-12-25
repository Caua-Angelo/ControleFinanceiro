# Proposal

## Why

O Resumo mostra um mês de cada vez. Quem quer saber os próprios hábitos (quanto gasta por mês em média, quanto costuma investir e em quê) precisa abrir mês por mês e fazer a conta.

## What Changes

- Uma aba nova no Resumo, "Análise", ao lado de "Cartões", com a escolha de 3, 6 ou 12 meses no lugar do seletor de mês e do filtro de tipo.
- **Seu mês típico**: a média por mês do que a pessoa gasta, investe, ganha e do que sobra, com a parte da receita e a diferença para o período anterior.
- **Gastos mês a mês** e **Investimentos mês a mês**, com a linha da média.
- **No que você gasta**: média por mês e % de cada categoria. O clique abre os gastos dela.
- **No que você investe**: total e % por categoria, e os 5 ativos que mais receberam dinheiro.
- **O que mudou**: as categorias do último mês fechado que mais subiram ou desceram em relação à média.
- **Gastos que se repetem**: os que aparecem em pelo menos metade dos meses.
- **Como você paga**: quanto foi em cada cartão e fora deles.

## Capabilities

### New Capabilities

- `analise-habitos`: a aba Análise, com as médias e os hábitos de gasto e investimento.

### Modified Capabilities

- `resumo-calendario-abas`: a barra do Resumo ganha a aba "Análise".

## Impact

- **Front-End**: `Utils/analise.ts` e `Components/AnaliseGastos.tsx` (novos), `Utils/resumo.ts`, `Components/AbasResumo.tsx` e `Pages/index.tsx`.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Testes**: Vitest em cada tarefa.
