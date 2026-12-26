## ADDED Requirements

### Requirement: Mês escolhido vale mais que o automático
O app SHALL escolher o mês da fatura sozinho só até a pessoa escolher um mês no Período, em "Mês da fatura" ou no gráfico. O Período MUST continuar abrindo no mês atual, com a opção da próxima fatura ligada ou não.

#### Scenario: Voltar para a fatura que venceu
- **GIVEN** a aba Cartões abriu sozinha em janeiro de 2027
- **WHEN** a pessoa escolhe dezembro de 2026 em "Mês da fatura", passa pela Visão geral e volta
- **THEN** a fatura continua em dezembro de 2026, sem a explicação

#### Scenario: Período não muda
- **WHEN** a opção está ligada e as faturas de dezembro já venceram
- **THEN** a Visão geral abre em dezembro de 2026
