## MODIFIED Requirements

### Requirement: Definir limites por categoria
O app SHALL permitir definir um limite mensal para cada categoria de despesa, em reais ou em % da receita, em um modal com todas elas. O limite vale para todos os meses. Deixar o campo vazio MUST tirar o limite. A % MUST ser maior que 0 e no máximo 100.

#### Scenario: Primeiro limite
- **WHEN** a pessoa define R$ 800,00 para "Mercado" e salva
- **THEN** o card "Limites de gasto" passa a mostrar "Mercado" com esse limite

#### Scenario: Limite em % da receita
- **WHEN** a pessoa define 10% para "Mercado" e a receita do mês é R$ 6.200,00
- **THEN** o card "Limites de gasto" mostra "Mercado" com o limite de R$ 620,00 e a % definida

#### Scenario: Tirar um limite
- **WHEN** a pessoa apaga o valor de "Mercado" e salva
- **THEN** "Mercado" sai do card, e os lançamentos continuam iguais

#### Scenario: Valor inválido
- **WHEN** um dos limites enviados é zero, negativo ou maior que 100%
- **THEN** a API recusa, explica o motivo e não grava nenhum
