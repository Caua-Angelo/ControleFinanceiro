# Design

## Context

- O Resumo já carrega todas as transações, compras parceladas e cartões, então a aba não precisa de consulta nova à API, só da lista de categorias.
- `totaisDoMes` e `despesasDoPeriodo` já dão os totais e as despesas de um mês, com compra no cartão no mês da fatura.

## Goals / Non-Goals

**Goals:**
- Responder "quanto eu costumo gastar e investir por mês, e em quê" sem conta manual.

**Non-Goals:**
- Dar conselho financeiro, prever meses futuros ou calcular rendimento dos investimentos.
- Período livre ou "Tudo". Um histórico antigo só com investimentos derrubaria a média de gastos.

## Decisions

1. **Só meses fechados.** O mês atual está incompleto e puxaria a média para baixo.
2. **Meses antes do primeiro lançamento não contam**, para uma conta nova não ter a média dividida por meses vazios. Um mês vazio depois disso conta como zero.
3. **Usar `totaisDoMes` e `despesasDoPeriodo`**, para a Análise nunca discordar da Visão geral.
4. **A comparação com o período anterior só aparece quando os gastos lançados cobrem ele todo.** Sem isso, a tela diria que o gasto disparou só porque antes não havia registro.
5. **"Investe" é o que foi aplicado**, sem descontar vendas. Venda de ativo é lançada como receita, e aqui segue assim, como no resto do app.
6. **Agrupar ativos e gastos repetidos pela descrição**, sem diferenciar maiúsculas e acentos. É o único campo que identifica o ativo.
7. **Parcela não entra em "Gastos que se repetem"**, porque tem data para acabar e já tem o próprio card.
8. **Período próprio na barra**, no lugar do seletor de mês e do filtro de tipo, que não mudam nada nesta aba.

## Risks / Trade-offs

- [O mesmo ativo escrito de dois jeitos vira duas linhas] → corrigir a descrição no lançamento junta as duas.
- [Um gasto fora do comum mexe na média de 3 meses] → o gráfico mês a mês mostra qual mês puxou.
- [Vendas de ativos aumentam o "Você ganha"] → é a regra atual dos totais, e mudá-la aqui faria as telas discordarem.
