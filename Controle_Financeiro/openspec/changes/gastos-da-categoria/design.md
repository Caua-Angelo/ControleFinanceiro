# Design

## Context

- `despesasDoPeriodo` monta a lista usada no total de Despesas, no Orçamento e no card, mas só guarda a categoria e o valor.
- O modal do gráfico de evolução já fecha por X, Esc e clique fora, e prende o foco.

## Goals / Non-Goals

**Goals:**
- Mostrar os gastos que formam o valor de uma categoria.

**Non-Goals:**
- Editar ou excluir pelo modal. Isso continua na aba Transações.
- Abrir modal a partir do card Orçamento.

## Decisions

1. **A lista vem de `despesasDoPeriodo`**, que passa a levar também a descrição, a data, o cartão e a parcela. Assim a soma do modal é sempre igual ao valor do card.
2. **Do maior para o menor**, como o card, porque a pergunta é o que mais pesou na categoria.
3. **A parcela mostra o vencimento, e a compra no cartão mostra a data da compra.** Uma compra de novembro pode aparecer em dezembro, no mês da fatura, e o nome do cartão explica por quê.
4. **O comportamento de modal sai do `ModalEvolucao` para `usePainelModal`**, em vez de ser copiado.

## Risks / Trade-offs

- [Em "Todos os meses" a lista pode ficar longa] → só a lista rola, com o total sempre visível.
