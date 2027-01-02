# orcamento-categoria Specification

## Purpose

Definir quanto se quer gastar por mês em cada categoria de despesa e mostrar, na mesma regra do total de Despesas, quanto ainda resta ou quanto passou.

## Requirements

### Requirement: Definir limites por categoria
O app SHALL permitir definir um limite mensal para cada categoria de despesa, em reais ou em % da receita, em um modal com todas elas. O limite vale para todos os meses. Deixar o campo vazio MUST tirar o limite. A % MUST ser maior que 0 e no máximo 100.

#### Scenario: Primeiro limite
- **WHEN** a pessoa define R$ 800,00 para "Mercado" e salva
- **THEN** o card "Gastos por categoria" passa a mostrar "Mercado" com esse limite

#### Scenario: Limite em % da receita
- **WHEN** a pessoa define 10% para "Mercado" e a receita do mês é R$ 6.200,00
- **THEN** o card "Gastos por categoria" mostra "Mercado" com o limite de R$ 620,00

#### Scenario: Tirar um limite
- **WHEN** a pessoa apaga o valor de "Mercado" e salva
- **THEN** "Mercado" fica sem limite no card, e os lançamentos continuam iguais

#### Scenario: Valor inválido
- **WHEN** um dos limites enviados é zero, negativo ou maior que 100%
- **THEN** a API recusa, explica o motivo e não grava nenhum

### Requirement: Gasto do mês por categoria
O gasto de cada categoria SHALL seguir a mesma regra do total de Despesas: compra no cartão conta no mês da fatura, parcela conta no mês em que vence, paga ou não, e devolução diminui o gasto da categoria no mês em que conta.

#### Scenario: Compra depois do fechamento
- **WHEN** uma compra de mercado no cartão é feita depois do fechamento de dezembro
- **THEN** ela conta no orçamento de janeiro

#### Scenario: Compra parcelada
- **WHEN** uma compra de R$ 300,00 em 3 vezes está na categoria "Casa"
- **THEN** cada mês conta R$ 100,00 em "Casa"

#### Scenario: Devolução dentro do limite
- **WHEN** o limite de "Roupas e acessórios" é R$ 300,00, a pessoa gastou R$ 350,00 e devolveu uma peça de R$ 100,00 no mesmo mês
- **THEN** a categoria mostra R$ 250,00 gastos e R$ 50,00 restantes

### Requirement: Limites separados por conta
A API SHALL devolver e alterar só os limites da própria conta. Usar uma categoria fora da lista fixa, ou que não seja de despesa, MUST ser recusado sem gravar nada.

#### Scenario: Mesma categoria em duas contas
- **WHEN** duas contas definem limites diferentes para a mesma categoria
- **THEN** cada uma vê só o seu

#### Scenario: Categoria que não é de despesa
- **WHEN** uma conta envia um limite para "Salário"
- **THEN** a API recusa e nada é gravado

### Requirement: Limite do total de gastos
O app SHALL permitir definir um limite mensal para o total de Despesas, em reais ou em % da receita, no mesmo modal. Investimentos MUST NOT contar nesse limite. Cada conta MUST ter no máximo um.

#### Scenario: Total em % da receita
- **WHEN** o limite do total é 60%, a receita é R$ 6.200,00 e as despesas somam R$ 2.677,80
- **THEN** o limite é R$ 3.720,00 e ainda restam R$ 1.042,20

### Requirement: Receita usada nos limites em %
Em mês passado ou futuro, a conta SHALL usar só a receita dele. No mês atual, SHALL usar a maior entre a receita do mês e a do mês anterior, e a tela MUST avisar quando usar a do mês anterior. Sem receita para usar, o limite em % MUST NOT ser calculado.

#### Scenario: Antes do salário
- **WHEN** dezembro, o mês atual, só tem R$ 30,00 de receita e novembro teve R$ 6.200,00
- **THEN** um limite de 10% é R$ 620,00 e a tela diz que usa a receita de novembro

#### Scenario: Mês passado
- **WHEN** a pessoa abre outubro, que teve R$ 5.000,00 de receita
- **THEN** um limite de 10% é R$ 500,00, mesmo que setembro tenha tido mais

#### Scenario: Sem receita
- **WHEN** o mês atual e o anterior não têm receita
- **THEN** o limite em % aparece sem valor, com a explicação, e os limites em reais continuam valendo

#### Scenario: Próximo mês ainda sem receita
- **WHEN** dezembro, o mês atual, teve R$ 6.200,00 de receita e a pessoa abre janeiro, que ainda não tem receita
- **THEN** o limite em % aparece sem valor em reais, com a explicação, e nenhum valor usa a receita de dezembro
