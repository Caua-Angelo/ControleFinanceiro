# Design

## Context

- Compra de ativo é uma transação do tipo Investimento (categorias "Ações e fundos", "Criptomoedas" e outras). Venda é uma Receita da categoria "Vendas", com o valor da operação. A descrição é o nome do ativo, como `PETR4`.
- A transação não guarda quantidade, então hoje o site não tem como saber o lucro de uma venda.
- Os totais são somados no site, em vários lugares: `Pages/index.tsx`, `Utils/historicoTotais.ts`, `Utils/analise.ts`, `Utils/relatorio.ts`, `Utils/evolucaoPorMes.ts`, `Utils/projecao.ts` e os Investimentos. A sobra do mês é receitas menos despesas menos investimentos (`sobraDoMes`).
- O Imposto de Renda usa o valor vendido de propósito: a isenção mensal das ações é sobre o total vendido no mês.

## Goals / Non-Goals

**Goals:**
- Receitas mostrarem só o que a pessoa ganhou com a venda.
- Investimentos mostrarem quanto continua aplicado.
- A pessoa digitar só o que já sabe: quanto pagou e quantas comprou ou vendeu.
- Nenhuma sobra mensal mudar, e nenhuma venda antiga mudar enquanto faltar quantidade.

**Non-Goals:**
- Eventos da empresa que mudam a quantidade (desdobramento, grupamento, bonificação).
- Cálculo de imposto.

## Decisions

1. **Coluna `Quantidade` (`decimal`, aceita vazio) na transação.** `decimal` porque cripto e frações de ações têm casas decimais. O valor da transação continua sendo o pago na compra e o recebido na venda.
2. **A API aceita a quantidade só em Investimento e em Receita da categoria "Vendas", e recusa zero ou negativa.**
3. **Preço médio calculado no site, por ativo, na ordem das datas.** O ativo é a descrição sem diferenciar maiúsculas e acentos, como em "No que você investe". Para cada ativo, percorre as compras e vendas em ordem de data, com as compras antes das vendas no mesmo dia: a compra soma quantidade e valor pago; a venda tira a quantidade vendida e o custo dela (preço médio × quantidade), sem mudar o preço médio. É a regra do preço médio da Receita Federal. Vender tudo zera o ativo, e a próxima compra começa um preço médio novo.
4. **Sem cálculo, a venda conta como hoje.** Isso acontece quando falta quantidade na venda ou em alguma compra anterior do mesmo ativo, ou quando a venda tem mais do que a posição calculada. O formulário diz qual é o caso, por exemplo "Faltam as quantidades de 2 compras de PETR4".
5. **Uma função só decide quanto cada lançamento soma em cada total** (`valorNosTotais`). Venda calculada: receita = valor − custo, investimento = −custo. Todos os somadores passam por ela, e um teste procura somas de receita feitas por fora dela.
6. **Prejuízo diminui as Receitas do mês, em vez de entrar em Despesas,** para não contar como gasto no "Quanto da receita foi gasto" nem nos orçamentos.
7. **Investimentos do mês podem ficar negativos.** O card e a dica mostram "R$ 200,00 resgatado". Os gráficos desenham esse mês em zero, para não mudar o eixo nem as regras de sobreposição dos números; a lista para leitor de tela traz o valor do mês.
8. **No formulário da venda, o campo Quantidade mostra embaixo o preço médio, a quantidade que a pessoa tem na data e o lucro ou o prejuízo,** calculados com as transações já carregadas.
9. **O custo é calculado no site, uma vez por lista carregada** (`comCustoDasVendas` em `useLancamentos`), e guardado em cada venda como `custoDaVenda` e `categoriaDaCompra`. Quem soma só lê esses campos.

## Risks / Trade-offs

- [Desdobramento ou bonificação não lançados deixam o preço médio errado] → a venda maior que a posição cai no caso sem cálculo e o formulário avisa; ajustar a quantidade fica para uma proposta futura.
- [Ativo com nomes diferentes nas compras e na venda] → o formulário mostra a posição calculada antes de salvar, e a pessoa vê que está zerada.
- [Algum total esquecido continua somando o valor inteiro] → teste que procura somas de Receita e Investimento fora de `valorNosTotais`.
- [Calcular o preço médio a cada tela custa tempo] → o cálculo é por ativo e linear no número de transações, feito uma vez por lista carregada.
- [API publicada antes da coluna existir derruba a listagem] → o script roda antes do merge; ele só adiciona uma coluna vazia.
