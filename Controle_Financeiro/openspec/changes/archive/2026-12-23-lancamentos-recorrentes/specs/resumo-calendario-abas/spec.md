# Spec Delta

## ADDED Requirements

### Requirement: Lista de recorrentes na aba Transações
O seletor da aba Transações SHALL ter a opção "Recorrentes", guardada em `?lista=recorrentes`. Ela SHALL mostrar todas as recorrências da conta, sem depender do Período, com descrição, valor, tipo, dia, próxima data e situação (ativa, pausada ou encerrada), e as ações Editar, Pausar ou Retomar, e Excluir. Os valores seguem o olhinho.

#### Scenario: Abrir a lista
- **WHEN** a pessoa toca em "Recorrentes"
- **THEN** aparecem as recorrências, com as ativas primeiro, ordenadas pela próxima data

#### Scenario: Nenhuma recorrência
- **WHEN** a conta não tem recorrência
- **THEN** a lista explica como criar uma pelo "+ Nova transação"

#### Scenario: Excluir pede confirmação
- **WHEN** a pessoa toca em "Excluir"
- **THEN** o app avisa que as transações já lançadas ficam e pede confirmação

### Requirement: Etiqueta nas transações recorrentes
Na lista de transações, as criadas por uma recorrência SHALL mostrar a etiqueta "Recorrente".

#### Scenario: Transação criada pelo app
- **WHEN** a pessoa vê a transação do aluguel recorrente na lista
- **THEN** a etiqueta "Recorrente" aparece ao lado da descrição
