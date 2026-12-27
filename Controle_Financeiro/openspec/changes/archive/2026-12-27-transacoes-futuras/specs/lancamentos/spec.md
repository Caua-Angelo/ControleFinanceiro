## ADDED Requirements

### Requirement: Transação com data futura
A API SHALL aceitar data futura em receita, despesa e investimento, ao criar e ao editar, até 5 anos depois de hoje, e MUST recusar data além disso. A transação futura SHALL contar nos totais do mês dela, como as outras.

#### Scenario: Gasto que já se sabe que vem
- **WHEN** hoje é 27/12/2026 e a pessoa cadastra a despesa "IPVA" com data 15/01/2027
- **THEN** a transação é salva, janeiro de 2027 fica disponível no seletor e ela conta nas despesas de janeiro

#### Scenario: Ano digitado errado
- **WHEN** a pessoa cadastra uma transação com data 15/01/2206
- **THEN** a API recusa e explica que a data pode ser de até 5 anos à frente

#### Scenario: Compra parcelada
- **WHEN** a pessoa cadastra uma compra parcelada com data futura
- **THEN** o app avisa que a data não pode ser futura e não salva

### Requirement: Etiqueta "Previsto" na lista de transações
Na lista de transações, cada transação com data depois de hoje SHALL mostrar a etiqueta "Previsto" ao lado da descrição. A partir do dia da transação, a etiqueta MUST NOT aparecer.

#### Scenario: Antes do dia
- **WHEN** hoje é 27/12/2026 e a transação é de 15/01/2027
- **THEN** ela mostra "Previsto"

#### Scenario: O dia chegou
- **WHEN** hoje é 15/01/2027 e a transação é de 15/01/2027
- **THEN** ela aparece sem a etiqueta, sem a pessoa fazer nada
