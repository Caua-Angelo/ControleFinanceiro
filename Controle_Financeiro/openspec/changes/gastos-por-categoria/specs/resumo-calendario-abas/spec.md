## MODIFIED Requirements

### Requirement: Coluna lateral da Visão geral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar, nesta ordem: mini gráfico de evolução dos meses com seletor 3m/6m/12m (receita com a parte gasta preenchida e investimento ao lado; clicar num mês escolhe o Período), o card "Gastos por categoria", a fatura do mês (total, total por cartão, nomes das compras e link "Parceladas") e as 4 últimas transações com "Ver todas", que abre a aba Transações.

#### Scenario: Ver todas
- **WHEN** o usuário clica em "Ver todas" em Últimas transações
- **THEN** a aba "Transações" fica selecionada

## ADDED Requirements

### Requirement: Card Gastos por categoria
O card "Gastos por categoria" SHALL mostrar as categorias com despesa no Período, da maior para a menor, cada uma com o nome, o valor, a % do total de despesas e uma barra do tamanho dessa %. A soma das categorias MUST ser igual ao total de Despesas sem filtro de tipo. O filtro de tipo MUST NOT mudar o card.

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
