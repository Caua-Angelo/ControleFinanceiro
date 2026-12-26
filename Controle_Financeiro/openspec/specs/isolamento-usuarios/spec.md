# isolamento-usuarios Specification

## Purpose

Garantir que cada conta só veja e altere os próprios dados.

## Requirements

### Requirement: Cartões e categorias de cada conta
A API SHALL listar só os cartões da própria conta. As categorias SHALL ser as mesmas para todas as contas. Ler, alterar ou excluir um cartão de outra conta MUST responder 404 sem mudar nada.

#### Scenario: Cartão de outra conta
- **WHEN** uma conta tenta ler, alterar ou excluir o cartão de outra
- **THEN** a API responde 404 e o cartão continua igual

### Requirement: Compras, parcelas e transações de cada conta
Ler, alterar ou excluir a compra ou a transação de outra conta, e pagar ou reabrir a parcela dela, MUST responder 403 sem mudar nada.

#### Scenario: Pagar parcela de outra conta
- **WHEN** uma conta tenta pagar a parcela de outra
- **THEN** a API responde 403, a parcela continua em aberto e a sessão de quem tentou continua ativa

### Requirement: Vínculo só com dados da própria conta
Compras e transações MUST NOT ser gravadas com cartão de outra conta, nem com uma categoria fora da lista fixa.

#### Scenario: Compra com cartão de outra conta
- **WHEN** uma conta tenta criar ou alterar uma compra usando o cartão de outra
- **THEN** a API responde 409 e nada é gravado

### Requirement: Categorias iguais e protegidas
As categorias, usadas por todas as contas, MUST NOT ser alteradas nem excluídas por uma conta.

#### Scenario: Tentativa de alterar categoria
- **WHEN** uma conta tenta alterar ou excluir uma categoria
- **THEN** a API responde 405 e a categoria continua igual

### Requirement: Dados só pela API do Octapod
Toda tabela do Octapod no banco MUST ter a proteção por linha ligada. O acesso público do Supabase MUST NOT ler nem alterar nenhum dado, e a API do Octapod SHALL continuar lendo e gravando.

#### Scenario: Acesso público às tabelas
- **GIVEN** uma pessoa com o endereço do projeto no Supabase e a chave pública
- **WHEN** ela consulta ou apaga registros das tabelas do Octapod
- **THEN** nenhuma linha é mostrada nem apagada

#### Scenario: Uso normal do site
- **WHEN** a pessoa entra no Octapod e vê, cadastra, edita ou exclui um lançamento
- **THEN** tudo funciona como antes

#### Scenario: Tabela nova sem proteção
- **WHEN** uma mudança cria uma tabela sem a proteção
- **THEN** os testes falham antes da publicação
