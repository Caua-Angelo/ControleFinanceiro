## ADDED Requirements

### Requirement: Custo da venda
A Receita da categoria "Vendas" SHALL ter um campo opcional "Quanto você pagou", com o custo das ações vendidas: o preço médio vezes a quantidade vendida. O campo SHALL aparecer só quando a categoria for "Vendas" e SHALL mostrar, antes de salvar, o lucro ou o prejuízo da venda. A API MUST aceitar o custo só em Receita da categoria "Vendas" e MUST recusar custo negativo. Custo maior que o valor da venda SHALL ser aceito como prejuízo.

#### Scenario: Venda com lucro
- **WHEN** a pessoa lança uma venda de R$ 250,00 e preenche R$ 200,00 em "Quanto você pagou"
- **THEN** o formulário mostra "Lucro de R$ 50,00" antes de salvar

#### Scenario: Custo em outra categoria
- **WHEN** a API recebe um custo numa Receita da categoria "Salário"
- **THEN** ela responde 400 e nada é gravado

#### Scenario: Custo negativo
- **WHEN** a API recebe um custo de -10
- **THEN** ela responde 400 e nada é gravado

### Requirement: Venda nos totais
Uma venda com custo SHALL somar em Receitas só o valor da venda menos o custo, e SHALL tirar o custo de Investimentos no mesmo mês. Prejuízo SHALL diminuir as Receitas e MUST NOT entrar em Despesas. O que sobrou no mês MUST continuar igual ao que seria com a venda inteira em Receitas. Isso SHALL valer no Resumo, na Visão geral, na Análise, no relatório, na evolução por mês e no filtro de tipo. Uma venda sem custo SHALL continuar somando o valor inteiro em Receitas.

#### Scenario: Comprar e vender
- **WHEN** a pessoa investiu R$ 200,00 em outubro e, em novembro, vendeu por R$ 250,00 com custo de R$ 200,00
- **THEN** novembro mostra Receitas de R$ 50,00 e Investimentos de −R$ 200,00
- **AND** o que sobrou em novembro é R$ 250,00, como antes

#### Scenario: Venda com prejuízo
- **WHEN** o mês tem R$ 1.000,00 de salário e uma venda de R$ 170,00 com custo de R$ 200,00
- **THEN** as Receitas do mês são R$ 970,00 e as Despesas não mudam

#### Scenario: Venda antiga sem custo
- **WHEN** uma venda de R$ 250,00 foi lançada sem custo
- **THEN** ela continua somando R$ 250,00 em Receitas e não muda Investimentos

### Requirement: Venda no calendário e na lista
No calendário e na aba Transações, a venda com custo SHALL mostrar o resultado como valor, com "+" e a cor de entrada quando for lucro, e com "−" e a cor de saída quando for prejuízo. O valor vendido SHALL aparecer no detalhe do lançamento.

#### Scenario: Lucro no calendário
- **WHEN** o dia tem uma venda de R$ 250,00 com custo de R$ 200,00
- **THEN** a etiqueta do dia mostra "+R$ 50,00" na cor de entrada

### Requirement: Investimentos negativos
Os cards, as dicas e os gráficos que mostram Investimentos SHALL aceitar valor negativo no mês. O card e a dica SHALL dizer "resgatado" quando o valor do mês for negativo, e o eixo dos gráficos SHALL marcar o zero.

#### Scenario: Mês só com venda
- **WHEN** o mês só tem uma venda com custo de R$ 200,00
- **THEN** o card de Investimentos mostra R$ 200,00 resgatado

### Requirement: Imposto de Renda com o valor vendido
"Vendas por mês" do Imposto de Renda MUST continuar somando o valor vendido de cada venda, com ou sem custo, porque a isenção mensal é sobre o valor vendido.

#### Scenario: Venda com custo no Imposto de Renda
- **WHEN** uma venda de R$ 250,00 tem custo de R$ 200,00
- **THEN** "Vendas por mês" mostra R$ 250,00
