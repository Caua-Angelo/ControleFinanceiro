## ADDED Requirements

### Requirement: Categorias iguais e protegidas
As categorias, usadas por todas as contas, MUST NOT ser alteradas nem excluídas por uma conta.

#### Scenario: Tentativa de alterar categoria
- **WHEN** uma conta tenta alterar ou excluir uma categoria
- **THEN** a API responde 405 e a categoria continua igual

## MODIFIED Requirements

### Requirement: Cartões e categorias de cada conta
A API SHALL listar só os cartões da própria conta. As categorias SHALL ser as mesmas para todas as contas. Ler, alterar ou excluir um cartão de outra conta MUST responder 404 sem mudar nada.

#### Scenario: Cartão de outra conta
- **WHEN** uma conta tenta ler, alterar ou excluir o cartão de outra
- **THEN** a API responde 404 e o cartão continua igual

### Requirement: Vínculo só com dados da própria conta
Compras e transações MUST NOT ser gravadas com cartão de outra conta, nem com uma categoria fora da lista fixa.

#### Scenario: Compra com cartão de outra conta
- **WHEN** uma conta tenta criar ou alterar uma compra usando o cartão de outra
- **THEN** a API responde 409 e nada é gravado

## REMOVED Requirements

### Requirement: Categorias básicas protegidas
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Categorias iguais e protegidas".
