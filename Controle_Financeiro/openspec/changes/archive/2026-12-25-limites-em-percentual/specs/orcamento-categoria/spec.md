## MODIFIED Requirements

### Requirement: Definir limites por categoria
O app SHALL permitir definir um limite mensal para cada categoria de despesa, em reais ou em % da receita, em um modal com todas elas. O limite vale para todos os meses. Deixar o campo vazio MUST tirar o limite. A % MUST ser maior que 0 e no máximo 100.

#### Scenario: Primeiro limite
- **WHEN** a pessoa define R$ 800,00 para "Mercado" e salva
- **THEN** o card "Orçamento" passa a mostrar "Mercado" com esse limite

#### Scenario: Limite em % da receita
- **WHEN** a pessoa define 10% para "Mercado" e a receita do mês é R$ 6.200,00
- **THEN** o card "Orçamento" mostra "Mercado" com o limite de R$ 620,00 e a % definida

#### Scenario: Tirar um limite
- **WHEN** a pessoa apaga o valor de "Mercado" e salva
- **THEN** "Mercado" sai do card, e os lançamentos continuam iguais

#### Scenario: Valor inválido
- **WHEN** um dos limites enviados é zero, negativo ou maior que 100%
- **THEN** a API recusa, explica o motivo e não grava nenhum

## ADDED Requirements

### Requirement: Limite do total de gastos
O app SHALL permitir definir um limite mensal para o total de Despesas, em reais ou em % da receita, no mesmo modal. Investimentos MUST NOT contar nesse limite. Cada conta MUST ter no máximo um.

#### Scenario: Total em % da receita
- **WHEN** o limite do total é 60%, a receita é R$ 6.200,00 e as despesas somam R$ 2.677,80
- **THEN** o limite é R$ 3.720,00 e ainda restam R$ 1.042,20

### Requirement: Receita usada nos limites em %
Em mês passado, a conta SHALL usar a receita dele. No mês atual e nos futuros, SHALL usar a maior entre a receita do mês e a do mês anterior, e a tela MUST avisar quando usar a do mês anterior. Sem receita nos dois, o limite em % MUST NOT ser calculado.

#### Scenario: Antes do salário
- **WHEN** dezembro, o mês atual, só tem R$ 30,00 de receita e novembro teve R$ 6.200,00
- **THEN** um limite de 10% é R$ 620,00 e a tela diz que usa a receita de novembro

#### Scenario: Mês passado
- **WHEN** a pessoa abre outubro, que teve R$ 5.000,00 de receita
- **THEN** um limite de 10% é R$ 500,00, mesmo que setembro tenha tido mais

#### Scenario: Sem receita
- **WHEN** não há receita no mês nem no anterior
- **THEN** o limite em % aparece sem valor, com a explicação, e os limites em reais continuam valendo
