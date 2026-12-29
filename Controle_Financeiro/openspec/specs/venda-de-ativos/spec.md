# venda-de-ativos Specification

## Purpose

Calcular o preço médio dos ativos pela quantidade das compras e vendas e contar só o lucro da venda como receita, sem mudar o que sobrou em cada mês.

## Requirements

### Requirement: Quantidade nas compras e vendas
Investimentos e Receitas da categoria "Vendas" SHALL ter um campo opcional "Quantidade", que aceita casas decimais. A API MUST aceitar a quantidade só nesses lançamentos e MUST recusar zero ou negativa.

#### Scenario: Compra com quantidade
- **WHEN** a pessoa lança um investimento "PETR4" de R$ 200,00 com quantidade 10
- **THEN** o lançamento é gravado com a quantidade

#### Scenario: Quantidade em outra categoria
- **WHEN** a API recebe uma quantidade numa Receita da categoria "Salário"
- **THEN** ela responde 400 e nada é gravado

#### Scenario: Quantidade zero
- **WHEN** a API recebe uma quantidade 0
- **THEN** ela responde 400 e nada é gravado

### Requirement: Preço médio e custo da venda
O site SHALL calcular o preço médio de cada ativo, agrupado pela descrição sem diferenciar maiúsculas e acentos, percorrendo as compras e vendas em ordem de data, com as compras antes das vendas no mesmo dia. A compra SHALL somar a quantidade e o valor pago. A venda SHALL tirar a quantidade vendida e o custo dela, que é o preço médio vezes a quantidade vendida, sem mudar o preço médio. A venda MUST ficar sem cálculo quando faltar a quantidade nela ou em alguma compra anterior do mesmo ativo, ou quando vender mais do que a posição calculada.

#### Scenario: Duas compras e uma venda
- **WHEN** a pessoa comprou 10 PETR4 por R$ 200,00 e depois 10 por R$ 300,00, e vendeu 5
- **THEN** o preço médio é R$ 25,00 e o custo da venda é R$ 125,00

#### Scenario: Venda depois de vender tudo
- **WHEN** a pessoa vendeu todas as PETR4 e depois comprou 10 por R$ 400,00
- **THEN** o preço médio volta a ser só o da compra nova, R$ 40,00

#### Scenario: Compra sem quantidade
- **WHEN** uma das compras anteriores de PETR4 não tem quantidade
- **THEN** a venda fica sem cálculo, e o formulário diz quantas compras estão sem quantidade

### Requirement: Resultado no formulário da venda
Ao lançar ou editar uma Receita da categoria "Vendas" com quantidade, o formulário SHALL mostrar o preço médio, quantas o site calcula que a pessoa tem na data e o lucro ou o prejuízo, antes de salvar. Sem cálculo, SHALL dizer o motivo e que a venda contará inteira como receita.

#### Scenario: Venda com lucro
- **WHEN** a pessoa tem 10 PETR4 com preço médio de R$ 20,00 e lança a venda de 10 por R$ 250,00
- **THEN** o formulário mostra "Lucro de R$ 50,00" antes de salvar

### Requirement: Venda nos totais
Uma venda calculada SHALL somar em Receitas só o valor da venda menos o custo, e SHALL tirar o custo de Investimentos no mesmo mês. Prejuízo SHALL diminuir as Receitas e MUST NOT entrar em Despesas. O que sobrou no mês MUST continuar igual ao que seria com a venda inteira em Receitas. Isso SHALL valer no Resumo, na Visão geral, na Análise, na evolução por mês e na busca da aba Transações. Com o filtro de tipo "Receitas", a venda calculada SHALL contar só o resultado; com "Investimentos", ela MUST NOT aparecer, como as outras receitas. Uma venda sem cálculo SHALL continuar somando o valor inteiro em Receitas.

#### Scenario: Comprar e vender
- **WHEN** a pessoa investiu R$ 200,00 em outubro e, em novembro, vendeu por R$ 250,00 ações com custo calculado de R$ 200,00
- **THEN** novembro mostra Receitas de R$ 50,00 e Investimentos de −R$ 200,00
- **AND** o que sobrou em novembro é R$ 250,00, como antes

#### Scenario: Venda com prejuízo
- **WHEN** o mês tem R$ 1.000,00 de salário e uma venda de R$ 170,00 com custo calculado de R$ 200,00
- **THEN** as Receitas do mês são R$ 970,00 e as Despesas não mudam

#### Scenario: Venda sem quantidade
- **WHEN** uma venda de R$ 250,00 foi lançada sem quantidade
- **THEN** ela continua somando R$ 250,00 em Receitas e não muda Investimentos

### Requirement: Venda no calendário e na lista
No calendário e na aba Transações, a venda calculada SHALL mostrar o resultado como valor, com "+" e a cor de entrada quando for lucro, e com "−" e a cor de saída quando for prejuízo. O valor vendido SHALL aparecer no detalhe do lançamento.

#### Scenario: Lucro no calendário
- **WHEN** o dia tem uma venda de R$ 250,00 com custo calculado de R$ 200,00
- **THEN** a etiqueta do dia mostra "+R$ 50,00" na cor de entrada

### Requirement: Investimentos negativos
Um mês com mais vendas calculadas do que compras SHALL ter Investimentos negativos. O card do Resumo e a dica do mês SHALL mostrar o valor sem sinal, seguido de "resgatado". Os gráficos de evolução e da Análise SHALL desenhar o investimento desse mês em zero, e a lista para leitor de tela SHALL trazer o valor do mês.

#### Scenario: Mês só com venda
- **WHEN** o mês só tem uma venda com custo calculado de R$ 200,00
- **THEN** o card de Investimentos mostra "R$ 200,00 resgatado"
- **AND** a coluna de investimento do mês fica em zero no gráfico de evolução

### Requirement: Venda no Excel e no PDF
No arquivo baixado, a venda calculada SHALL virar duas linhas na data dela: o resultado, como Receita, com "(lucro da venda)" ou "(prejuízo da venda)" depois do nome do ativo, e o custo negativo, como Investimento na categoria da compra, com "(custo da venda)". Os totais do arquivo MUST ser iguais aos do Resumo.

#### Scenario: Baixar dezembro
- **WHEN** dezembro tem uma venda de PETR4 de R$ 250,00 com custo calculado de R$ 200,00
- **THEN** o arquivo traz "PETR4 (lucro da venda)" com R$ 50,00 e "PETR4 (custo da venda)" com −R$ 200,00
- **AND** os totais são Receitas R$ 50,00 e Investimentos −R$ 200,00

### Requirement: Imposto de Renda com o valor vendido
"Vendas por mês" do Imposto de Renda MUST continuar somando o valor vendido de cada venda, calculada ou não, porque a isenção mensal é sobre o valor vendido.

#### Scenario: Venda calculada no Imposto de Renda
- **WHEN** uma venda de R$ 250,00 tem custo calculado de R$ 200,00
- **THEN** "Vendas por mês" mostra R$ 250,00
