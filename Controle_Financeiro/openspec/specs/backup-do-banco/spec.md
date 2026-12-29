# backup-do-banco Specification

## Purpose

Guardar todo dia uma cópia criptografada e conferida do banco de produção, em um repositório privado, para recuperar os dados se algo der errado.

## Requirements

### Requirement: Cópia diária do banco
O banco de produção SHALL ser copiado uma vez por dia, sem depender do computador do Cauã. A cópia MUST ser criptografada antes de ser guardada e MUST ficar em um repositório privado.

#### Scenario: Cópia do dia
- **WHEN** chega o horário da rotina
- **THEN** uma cópia criptografada do banco fica guardada com a data

#### Scenario: O GitHub pula um horário
- **GIVEN** a rotina da madrugada não foi iniciada
- **WHEN** chega o próximo horário de reserva
- **THEN** a cópia do dia é feita

#### Scenario: O dia já tem cópia
- **GIVEN** já existe uma cópia com a data de hoje
- **WHEN** chega um horário de reserva
- **THEN** nenhuma outra cópia é feita

#### Scenario: Cópia pedida na hora
- **WHEN** a rotina é iniciada à mão
- **THEN** uma cópia é feita na hora, com a mesma conferência

### Requirement: Cópia que restaura
Cada cópia MUST ser restaurada em um banco temporário antes de ser guardada. Uma falha MUST gerar um aviso por e-mail.

#### Scenario: Cópia boa
- **WHEN** a cópia é restaurada
- **THEN** cada tabela tem a mesma quantidade de linhas do banco copiado

#### Scenario: Cópia com problema
- **WHEN** a cópia não abre, não restaura ou vem com linhas faltando
- **THEN** a rotina falha, as cópias anteriores continuam guardadas e o GitHub avisa por e-mail

### Requirement: Cópias guardadas
A rotina SHALL manter as 30 últimas cópias diárias e uma por mês nos últimos 12 meses.

#### Scenario: Limpeza
- **WHEN** uma cópia nova passa na conferência
- **THEN** só as que passaram desses limites são apagadas

### Requirement: Acesso só de leitura
A rotina MUST entrar no banco com um usuário que não consegue alterar nem apagar dados.

#### Scenario: Tentativa de apagar
- **WHEN** o usuário do backup tenta apagar uma transação
- **THEN** o banco recusa
