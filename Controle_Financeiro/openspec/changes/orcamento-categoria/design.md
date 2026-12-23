# Design

## Context

- O front-end já carrega todas as transações e compras parceladas da conta, com a categoria de cada uma, e calcula os totais do mês.
- No total de Despesas, a compra no cartão conta no mês da fatura, e a parcela conta no mês em que vence.
- Existem categorias básicas, sem dono, usadas por todas as contas. Elas não podem ser alteradas.

## Goals / Non-Goals

**Goals:**
- Mostrar, sem conta à mão, quanto ainda dá para gastar em cada categoria no mês.

**Non-Goals:**
- Limite diferente para cada mês, ou sobra que passa para o mês seguinte.
- Limite para receita ou investimento (as metas são outra melhoria da lista).
- Bloquear o cadastro ou avisar por e-mail quando o limite passa.

## Decisions

1. **Tabela `Orcamento`** com conta, categoria e valor, uma linha por par. Um campo em `Categoria` não serve, porque o limite numa categoria básica valeria para todas as contas.
2. **Gasto calculado no front-end**, com a mesma regra do total de Despesas. Assim o card e o total do mês nunca discordam, e não há uma segunda versão da regra na API.
3. **Um limite só, para todos os meses.** Ver um mês antigo compara com o limite atual. Guardar o histórico de limites complicaria a tela para um ganho pequeno.
4. **Card abaixo do calendário, na Visão geral.** Mostra só as categorias com limite, da mais perto de estourar para a mais folgada. Sem nenhum limite, explica para que serve e oferece "Definir limites".
5. **Um modal com todas as categorias de despesa**, com um campo de valor cada. Campo vazio tira o limite. É mais rápido que abrir categoria por categoria.
6. **Rotas:** `GET /api/orcamentos` e `PUT /api/orcamentos`, que recebe a lista inteira e grava tudo de uma vez. Se um item é inválido, nada é gravado.
7. **O filtro de tipo da barra não muda o card**, que é sempre de despesas. Com "Todos os meses", o card pede para escolher um mês.
8. **Categoria excluída leva o limite junto.** Categoria que deixa de ser de despesa sai do card.
9. **Olhinho:** com os valores escondidos, somem os valores, as porcentagens e o tamanho das barras.

## Risks / Trade-offs

- [Mudar o limite muda a leitura dos meses antigos] → é uma escolha pela simplicidade; os lançamentos não mudam.
- [Compra no cartão perto do fechamento conta no mês seguinte] → é a mesma regra do total de Despesas, então os números batem.

## Migration Plan

1. O Cauã roda o script no Supabase antes do merge. A API atual ignora a tabela nova.
2. Merge e publicação.
3. Para voltar atrás, basta publicar a versão anterior; a tabela pode ficar.
