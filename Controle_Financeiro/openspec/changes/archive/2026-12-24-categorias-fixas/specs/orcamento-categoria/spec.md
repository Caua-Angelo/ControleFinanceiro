## ADDED Requirements

### Requirement: Limites separados por conta
A API SHALL devolver e alterar só os limites da própria conta. Usar uma categoria fora da lista fixa, ou que não seja de despesa, MUST ser recusado sem gravar nada.

#### Scenario: Mesma categoria em duas contas
- **WHEN** duas contas definem limites diferentes para a mesma categoria
- **THEN** cada uma vê só o seu

#### Scenario: Categoria que não é de despesa
- **WHEN** uma conta envia um limite para "Salário"
- **THEN** a API recusa e nada é gravado

## MODIFIED Requirements

### Requirement: Definir limites por categoria
O app SHALL permitir definir um limite mensal em reais para cada categoria de despesa, em um modal com todas elas. O limite vale para todos os meses. Deixar o campo vazio MUST tirar o limite.

#### Scenario: Primeiro limite
- **WHEN** a pessoa define R$ 800,00 para "Mercado" e salva
- **THEN** o card "Orçamento" passa a mostrar "Mercado" com esse limite

#### Scenario: Tirar um limite
- **WHEN** a pessoa apaga o valor de "Mercado" e salva
- **THEN** "Mercado" sai do card, e os lançamentos continuam iguais

#### Scenario: Valor inválido
- **WHEN** um dos limites enviados é zero ou negativo
- **THEN** a API recusa, explica o motivo e não grava nenhum

## REMOVED Requirements

### Requirement: Limites de cada conta
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Limites separados por conta".
