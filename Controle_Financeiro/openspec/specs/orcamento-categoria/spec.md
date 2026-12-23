# orcamento-categoria Specification

## Purpose

Definir quanto se quer gastar por mês em cada categoria de despesa e mostrar, na mesma regra do total de Despesas, quanto ainda resta ou quanto passou.

## Requirements

### Requirement: Definir limites por categoria
O app SHALL permitir definir um limite mensal em reais para cada categoria de despesa, inclusive as básicas, em um modal com todas elas. O limite vale para todos os meses. Deixar o campo vazio MUST tirar o limite.

#### Scenario: Primeiro limite
- **WHEN** a pessoa define R$ 800,00 para "Mercado" e salva
- **THEN** o card "Orçamento" passa a mostrar "Mercado" com esse limite

#### Scenario: Tirar um limite
- **WHEN** a pessoa apaga o valor de "Mercado" e salva
- **THEN** "Mercado" sai do card, e os lançamentos continuam iguais

#### Scenario: Valor inválido
- **WHEN** um dos limites enviados é zero ou negativo
- **THEN** a API recusa, explica o motivo e não grava nenhum

### Requirement: Limites de cada conta
A API SHALL devolver e alterar só os limites da própria conta. Usar uma categoria de outra conta, ou que não seja de despesa, MUST ser recusado sem gravar nada.

#### Scenario: Categoria básica
- **WHEN** duas contas definem limites diferentes para a mesma categoria básica
- **THEN** cada uma vê só o seu

#### Scenario: Categoria de outra conta
- **WHEN** uma conta envia um limite para a categoria de outra
- **THEN** a API responde 409 e nada é gravado

#### Scenario: Categoria excluída
- **WHEN** a pessoa exclui uma categoria que tem limite e não tem lançamentos
- **THEN** a categoria e o limite são excluídos

### Requirement: Gasto do mês por categoria
O gasto de cada categoria SHALL seguir a mesma regra do total de Despesas: compra no cartão conta no mês da fatura, e parcela conta no mês em que vence, paga ou não.

#### Scenario: Compra depois do fechamento
- **WHEN** uma compra de mercado no cartão é feita depois do fechamento de dezembro
- **THEN** ela conta no orçamento de janeiro

#### Scenario: Compra parcelada
- **WHEN** uma compra de R$ 300,00 em 3 vezes está na categoria "Casa"
- **THEN** cada mês conta R$ 100,00 em "Casa"
