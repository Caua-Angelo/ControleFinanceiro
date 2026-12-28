## ADDED Requirements

### Requirement: Limites em Gastos por categoria
Cada categoria com limite SHALL mostrar no card "Gastos por categoria" um risco na barra, na posição do limite, e o texto com o limite e quanto resta ou quanto passou. Acima do limite, a barra e o texto SHALL ficar vermelhos; acima de 80% até 100%, o que resta SHALL aparecer na cor de aviso.

#### Scenario: Dentro do limite
- **WHEN** o gasto do mês em "Lazer" é R$ 120,00 de um limite de R$ 300,00
- **THEN** o risco marca R$ 300,00, a barra não fica vermelha e o texto diz "Restam R$ 180,00"

#### Scenario: Passou do limite
- **WHEN** o gasto é R$ 860,00 de um limite de R$ 800,00
- **THEN** a barra fica vermelha, o risco marca R$ 800,00 e o texto diz "Passou R$ 60,00"

#### Scenario: Limite em % sem receita
- **WHEN** o limite é em % e não há receita para usar
- **THEN** a categoria mostra a % e a explicação, sem o risco

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card não mostra limites

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** o risco, o valor do limite e quanto resta ou passou não aparecem

### Requirement: Categorias com limite sempre alcançáveis
Categoria que passou do limite SHALL aparecer mesmo fora das 5 maiores. Categoria com limite e sem gasto SHALL ficar no fim da lista. Se os limites não carregarem, o card MUST avisar e continuar mostrando os gastos.

#### Scenario: Passou fora das 5 maiores
- **WHEN** a sexta maior categoria passou do limite
- **THEN** ela aparece sem clicar em "Ver mais"

#### Scenario: Limite sem gasto
- **WHEN** "Roupas e acessórios" tem limite de R$ 150,00 e nenhum gasto no mês
- **THEN** ela aparece no fim da lista com "Restam R$ 150,00", sem abrir a janela de gastos

#### Scenario: Limites não carregaram
- **WHEN** a busca dos limites falha
- **THEN** o card mostra os gastos e avisa que não foi possível carregar os limites

## MODIFIED Requirements

### Requirement: Card Gastos por categoria
O card "Gastos por categoria" SHALL mostrar as categorias com despesa no Período, da maior para a menor, cada uma com o nome, o valor, a % do total de despesas e uma barra. Sem limites no mês, a barra SHALL ter o tamanho dessa %; com limites, SHALL ser proporcional ao maior gasto ou limite do mês. A soma das categorias MUST ser igual ao total de Despesas sem filtro de tipo. O filtro de tipo MUST NOT mudar o card.

#### Scenario: Parte de cada categoria
- **WHEN** o mês tem R$ 750,00 de despesas em "Moradia" e R$ 250,00 em "Mercado"
- **THEN** "Moradia" aparece primeiro com 75% e "Mercado" depois com 25%

#### Scenario: Compra no cartão e parcela
- **WHEN** o mês tem uma compra no cartão que cai na fatura dele e uma parcela que vence nele
- **THEN** as duas contam na categoria de cada compra

#### Scenario: Mais de 5 categorias
- **WHEN** o mês tem gasto em 9 categorias
- **THEN** aparecem as 5 maiores e o botão "Ver mais 4 categorias", que mostra todas e vira "Mostrar menos"

#### Scenario: Menos de 1%
- **WHEN** uma categoria tem menos de 1% do total
- **THEN** aparece "<1%"

#### Scenario: Mês sem gasto
- **WHEN** o mês não tem despesa
- **THEN** o card diz que não há gastos no mês

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card soma as despesas de todos os meses

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** os valores, as porcentagens e o tamanho das barras não aparecem

## REMOVED Requirements

### Requirement: Card Orçamento na Visão geral
**Reason**: repetia os gastos que "Gastos por categoria" já mostra.
**Migration**: os limites por categoria aparecem em "Gastos por categoria", e o botão "Definir limites" continua no card do resumo do mês.
