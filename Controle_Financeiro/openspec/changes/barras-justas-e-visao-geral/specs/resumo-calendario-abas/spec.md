## MODIFIED Requirements

### Requirement: Card Gastos por categoria
O card "Gastos por categoria" SHALL mostrar as categorias com despesa no Período, da maior para a menor, cada uma com o nome, o valor, a % do total de despesas e uma barra de 12px sobre um trilho visível. A soma das categorias MUST ser igual ao total de Despesas sem filtro de tipo. O filtro de tipo MUST NOT mudar o card.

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

### Requirement: Limites em Gastos por categoria
Cada categoria com limite SHALL mostrar no card "Gastos por categoria" um risco na barra, na posição do limite em relação ao total de despesas do mês, e o texto com o limite e quanto resta ou quanto passou. Acima do limite, a barra e o texto SHALL ficar vermelhos; acima de 80% até 100%, o que resta SHALL aparecer na cor de aviso. Limite maior que o total de despesas do mês MUST NOT ter risco, e o texto continua.

#### Scenario: Dentro do limite
- **WHEN** o gasto do mês em "Lazer" é R$ 120,00 de um limite de R$ 300,00, e as despesas do mês somam R$ 1.000,00
- **THEN** o risco fica em 30% do trilho, a barra não fica vermelha e o texto diz "Restam R$ 180,00"

#### Scenario: Passou do limite
- **WHEN** o gasto é R$ 860,00 de um limite de R$ 800,00, e as despesas do mês somam R$ 2.000,00
- **THEN** a barra fica vermelha, o risco fica em 40% do trilho e o texto diz "Passou R$ 60,00"

#### Scenario: Limite em % sem receita
- **WHEN** o limite é em % e não há receita para usar
- **THEN** a categoria mostra a % e a explicação, sem o risco

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card não mostra limites

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** o risco, o valor do limite e quanto resta ou passou não aparecem

#### Scenario: Limite maior que os gastos do mês
- **WHEN** o limite de "Lazer" é R$ 300,00 e as despesas do mês somam R$ 200,00
- **THEN** a barra aparece sem o risco, e o texto continua dizendo o limite e quanto resta

### Requirement: Limite do total no card de totais
Com um limite para o total de gastos, o card "Para onde foi a receita" SHALL marcar esse limite em cima da barra da receita, sem cortá-la, e dizer quanto resta ou quanto passou. Quando o limite é em % e a conta usa a receita do mês anterior, a frase SHALL dizer de qual mês é a receita. O card SHALL ter o link "Definir limites" ao lado do título, que abre a janela "Limites de gasto". Com filtro de tipo ou em "Todos os meses", o limite MUST NOT aparecer.

#### Scenario: Dentro do limite
- **WHEN** o limite é 60% e 43% da receita foi gasta
- **THEN** uma marca aponta 60% da barra e o card diz quanto ainda resta

#### Scenario: Passou do limite
- **WHEN** as despesas passam do limite do total
- **THEN** o card diz, em vermelho, quanto passou

#### Scenario: Sem barra
- **WHEN** o mês ainda não tem receita
- **THEN** o card mostra só a frase do limite, sem a marca

#### Scenario: Limite maior que a barra
- **WHEN** o limite em reais é maior que a receita e que tudo o que saiu no mês
- **THEN** o card mostra só a frase do limite, sem a marca

#### Scenario: Sem limite definido
- **WHEN** a pessoa não definiu limite para o total
- **THEN** a barra aparece sem a marca e sem a frase

#### Scenario: Receita do mês anterior
- **WHEN** em janeiro o limite é 30% e a conta usa a receita de dezembro
- **THEN** a frase diz "30% da receita de dez"

### Requirement: Transação prevista no calendário
Na lista do dia escolhido, na janela com tudo de um dia e na lista por dia do celular, o dia depois de hoje que tem transação SHALL mostrar a etiqueta "Previsto" uma vez, ao lado da data. As transações dessas listas e a grade do mês MUST NOT mostrar a etiqueta.

#### Scenario: Dia futuro escolhido
- **WHEN** hoje é 27/12/2026 e a pessoa clica no dia 30, que tem as despesas "Presente" e "Mercado"
- **THEN** a etiqueta "Previsto" aparece uma vez, ao lado de "Transações de 30 de dezembro"

#### Scenario: Dia futuro só com fatura
- **WHEN** um dia depois de hoje tem só o pagamento de uma fatura
- **THEN** ele não mostra a etiqueta

#### Scenario: Celular
- **WHEN** a pessoa vê a lista por dia numa tela de 360px com uma transação futura
- **THEN** a etiqueta aparece ao lado da data, sem causar rolagem horizontal

## ADDED Requirements

### Requirement: Barra justa por categoria
Em "Gastos por categoria", com ou sem limites, cada barra SHALL ocupar do trilho a mesma parte que a categoria tem no total de despesas, sem arredondar. A soma das barras de todas as categorias MUST dar 100%.
#### Scenario: Barra do tamanho da parte
- **WHEN** "Moradia" é 20% das despesas do mês e há limites definidos
- **THEN** a barra de "Moradia" ocupa 20% do trilho, mesmo sendo o maior gasto

#### Scenario: Soma das barras
- **WHEN** a pessoa abre "Ver mais" e vê todas as categorias
- **THEN** as barras somadas ocupam 100% de um trilho

### Requirement: Título do calendário sem frase de apoio
O card do calendário SHALL ter só o título "Calendário de transações" e o "i", sem frase acima dele.

#### Scenario: Abrir a Visão geral
- **WHEN** a pessoa vê o calendário no computador ou no celular
- **THEN** "Seu mês, dia a dia" não aparece
