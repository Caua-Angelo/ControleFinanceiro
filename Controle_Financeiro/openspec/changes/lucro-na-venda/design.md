# Design

## Context

- Compra de ativo é uma transação do tipo Investimento (categorias "Ações e fundos", "Criptomoedas" e outras). Venda é uma Receita da categoria "Vendas", com o valor da operação.
- A transação não guarda quantidade nem preço médio, então o site não tem como saber o lucro de uma venda.
- Os totais são somados no site, em vários lugares: `Pages/index.tsx`, `Utils/historicoTotais.ts`, `Utils/analise.ts`, `Utils/relatorio.ts`, `Utils/evolucaoPorMes.ts`, `Utils/projecao.ts` e os Investimentos. A sobra do mês é receitas menos despesas menos investimentos (`sobraDoMes`).
- O Imposto de Renda usa o valor vendido de propósito: a isenção mensal das ações é sobre o total vendido no mês.

## Goals / Non-Goals

**Goals:**
- Receitas mostrarem só o que a pessoa ganhou com a venda.
- Investimentos mostrarem quanto continua aplicado.
- Nenhuma sobra mensal mudar, e nenhuma venda antiga mudar sem a pessoa preencher o custo.

**Non-Goals:**
- Controle de posição, quantidade ou preço médio no site.
- Cálculo de imposto.

## Decisions

1. **Custo informado na própria venda, numa coluna `CustoDaVenda` que aceita vazio.** O valor da transação continua sendo o valor vendido, que o Imposto de Renda precisa. A corretora e o Investidor 10 já mostram o preço médio, então a pessoa só multiplica pela quantidade vendida. Calcular o preço médio no site pediria quantidade em toda compra e venda, inclusive nas antigas.
2. **A API aceita o custo só em Receita da categoria "Vendas", e recusa valor negativo.** Custo maior que o valor da venda é aceito: é prejuízo. Custo zero é aceito, para ações recebidas sem pagar, como bonificação.
3. **Uma função só decide quanto cada lançamento soma em cada total** (`valorNosTotais(t)` devolve `{ receita, investimento }`). Venda com custo: receita = valor − custo, investimento = −custo. Todos os somadores passam por ela, e um teste procura somas de receita feitas por fora dela.
4. **Prejuízo diminui as Receitas do mês, em vez de entrar em Despesas,** para não contar como gasto no "Quanto da receita foi gasto" nem nos orçamentos.
5. **Investimentos do mês podem ficar negativos.** Os gráficos que mostram investimentos aceitam valor abaixo de zero, com o zero marcado no eixo.
6. **Venda sem custo conta como hoje.** É o que garante que os números atuais não mudam sozinhos.
7. **Campo "Quanto você pagou" só aparece quando a categoria é "Vendas",** com a explicação "Preço médio × quantidade vendida. Deixe vazio para contar a venda inteira como receita." e o resultado calculado logo abaixo ("Lucro de R$ 50,00" ou "Prejuízo de R$ 30,00").

## Risks / Trade-offs

- [Pessoa digita o preço médio de uma ação em vez do custo total] → o resultado aparece no formulário antes de salvar, e a explicação fala em quantidade.
- [Algum total esquecido continua somando o valor inteiro] → teste que procura somas de Receita e Investimento fora de `valorNosTotais`.
- [API publicada antes da coluna existir derruba a listagem] → o script roda antes do merge; ele só adiciona uma coluna vazia.
- [Investimentos negativos estranham na primeira vez] → o card e a dica dizem "resgatado" quando o valor do mês é negativo.
