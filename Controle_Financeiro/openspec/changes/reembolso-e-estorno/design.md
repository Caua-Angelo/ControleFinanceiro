# Design

## Context

- Despesa é uma transação do tipo Despesa, com categoria de despesa e, se foi no cartão, `CartaoId`. A API só aceita cartão em despesa e só aceita valor maior que zero.
- "Reembolsos" é uma categoria de receita. Quem recebe dinheiro de volta lança ali, e o gasto da categoria original continua inteiro.
- As despesas do mês saem de uma lista só, `despesasDoPeriodo` (`Utils/orcamento.ts`): compra no cartão conta no mês da fatura (`mesCompetenciaTransacao`) e parcela no mês do vencimento. O total de Despesas, o orçamento, a Análise e o histórico usam essa lista.
- A fatura é montada em `Utils/fatura.ts` (`comprasDasFaturas`, `situacaoDaFatura`, que já tem `sobra` para pagamentos acima do total). O limite usado sai de `Utils/limiteDoCartao.ts`. O lembrete por e-mail calcula a fatura na API, em `LembreteVencimentoRepository`, e precisa dar o mesmo valor do site.
- A importação de extrato (`Utils/linhasDoExtrato.ts`) já reconhece o crédito no cartão que não é pagamento e o deixa desmarcado com o motivo "Dinheiro devolvido no cartão (estorno)".

## Goals / Non-Goals

**Goals:**
- O gasto de cada categoria e a fatura do cartão mostrarem o que a pessoa de fato gastou depois do dinheiro devolvido.
- Lançar uma devolução em dois cliques a partir da compra.
- Nenhum número antigo mudar sem a pessoa editar.

**Non-Goals:**
- Ligar a devolução à compra original.
- Cancelar compra parcelada.
- Converter os reembolsos antigos por script.

## Decisions

1. **Marca `Devolucao` (boolean) na despesa, em vez de um tipo novo ou de valor negativo.** A devolução é uma despesa ao contrário: tem categoria de despesa, pode ter cartão e segue as mesmas regras de mês e de fatura. Com a marca, todas as regras de categoria e de cartão continuam valendo. O valor continua positivo, como no resto do site, e quem soma troca o sinal. Valor negativo foi descartado porque a API, os formulários e a busca por valor contam com valor positivo.
2. **A API aceita a marca só em Despesa de categoria de despesa** e a recusa em compra parcelada e em recorrência.
3. **Uma função só dá o sinal.** `despesasDoPeriodo` passa a devolver a devolução com valor negativo e a marca `devolucao: true`. Total de Despesas, orçamento, Análise, histórico, busca e relatório já somam essa lista. Um teste procura somas de despesa feitas por fora dela.
4. **Os totais não falam em devolução** (pedido do Cauã). Card de Despesas, categorias, limites, Análise e gráficos mostram só o valor já descontado, sem linha nem etiqueta de devolvido. Categoria com zero ou menos some das listas e da rosca; total abaixo de zero aparece como R$ 0,00 e os gráficos desenham zero. A devolução só aparece como lançamento no calendário, na lista de transações, no extrato da fatura e nas despesas dedutíveis do IR (decisão do Cauã).
5. **Na fatura, a devolução no cartão entra pela mesma regra de fechamento da compra** e diminui o total. Quando o total fica negativo, a fatura mostra R$ 0,00 a pagar e "Crédito de R$ X para a próxima fatura", e esse crédito entra como uma linha na fatura seguinte do mesmo cartão, até acabar. O mesmo cálculo vai para a API, no lembrete, com teste que compara os dois com os mesmos dados.
6. **Limite usado = faturas a pagar com as devoluções.** Como o limite já sai das faturas, a devolução libera o limite sem regra nova, inclusive o crédito levado adiante.
7. **"Gastos que se repetem" ignora as devoluções.** "Como você paga" usa o valor de cada cartão já descontado.
8. **Imposto de Renda:** a devolução de "Saúde" ou "Educação" entra como linha negativa em "Despesas dedutíveis", marcada e com o mesmo controle de marcar e desmarcar, porque a dedução é do valor pago menos o reembolsado.
9. **Importação:** o crédito no cartão que não é pagamento vem marcado como devolução no cartão. A categoria é sugerida pela despesa mais recente de mesma descrição. Sem sugestão, a linha pede a categoria, como hoje. Crédito na conta corrente continua como receita, porque não dá para saber se é reembolso; a pessoa pode trocar a linha para devolução.
10. **Formulário:** com o tipo Despesa, aparece a caixa "Dinheiro devolvido (estorno ou reembolso)". Marcada, o campo de data passa a dizer "Data em que o dinheiro voltou", e somem "Parcelado" e "Repetir todo mês". Ao escolher a categoria de receita "Reembolsos", aparece o aviso que sugere a devolução.
11. **Ação "Registrar devolução"** nas despesas da lista e do calendário, que abre o formulário com a marca, a descrição, a categoria, o cartão e o valor, e a data de hoje.

## Risks / Trade-offs

- [Alguma soma esquecida continua somando a devolução como gasto] → teste que procura somas de despesa fora de `despesasDoPeriodo`, e o sinal sai de um lugar só.
- [Site e e-mail darem faturas diferentes] → teste da API com os mesmos casos do teste do site: devolução, crédito levado adiante, crédito maior que a fatura seguinte.
- [Crédito levado adiante confundir quem compara com o banco] → a linha "Crédito da fatura anterior" aparece no extrato da fatura, com o mês de origem.
- [API publicada antes da coluna existir derruba a listagem] → o script roda antes do merge; ele só adiciona a coluna com `false`.
- [Pessoa continuar usando "Reembolsos" na receita] → o aviso no formulário; nada é bloqueado.
