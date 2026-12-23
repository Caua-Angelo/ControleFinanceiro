# isolamento-usuarios Specification

## Purpose

Garantir que cada conta só veja e altere os próprios dados.

## Requirements

### Requirement: Cartões e categorias de cada conta
A API SHALL listar só os cartões da própria conta, e só as categorias da própria conta mais as básicas. Ler, alterar ou excluir um cartão ou uma categoria de outra conta MUST responder 404 sem mudar nada.

#### Scenario: Cartão de outra conta
- **WHEN** uma conta tenta ler, alterar ou excluir o cartão de outra
- **THEN** a API responde 404 e o cartão continua igual

### Requirement: Categorias básicas protegidas
As categorias básicas, usadas por todas as contas, MUST NOT ser alteradas nem excluídas por uma conta.

#### Scenario: Tentativa de alterar categoria básica
- **WHEN** uma conta tenta alterar ou excluir uma categoria básica
- **THEN** a API responde 409 e a categoria continua igual

### Requirement: Compras, parcelas e transações de cada conta
Ler, alterar ou excluir a compra ou a transação de outra conta, e pagar ou reabrir a parcela dela, MUST responder 403 sem mudar nada.

#### Scenario: Pagar parcela de outra conta
- **WHEN** uma conta tenta pagar a parcela de outra
- **THEN** a API responde 403, a parcela continua em aberto e a sessão de quem tentou continua ativa

### Requirement: Vínculo só com dados da própria conta
Compras e transações MUST NOT ser gravadas com cartão ou categoria de outra conta.

#### Scenario: Compra com cartão de outra conta
- **WHEN** uma conta tenta criar ou alterar uma compra usando o cartão de outra
- **THEN** a API responde 409 e nada é gravado
