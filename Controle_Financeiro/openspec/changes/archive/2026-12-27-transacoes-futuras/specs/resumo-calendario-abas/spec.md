## ADDED Requirements

### Requirement: Transação prevista no calendário
Na lista do dia escolhido e na lista por dia do celular, a transação com data depois de hoje SHALL mostrar a etiqueta "Previsto". A grade do mês MUST NOT mostrar a etiqueta.

#### Scenario: Dia futuro escolhido
- **WHEN** hoje é 27/12/2026 e a pessoa clica no dia 30, que tem a despesa "Presente"
- **THEN** a lista do dia mostra "Presente" com a etiqueta "Previsto"

#### Scenario: Celular
- **WHEN** a pessoa vê a lista por dia numa tela de 360px com uma transação futura
- **THEN** a etiqueta aparece sem causar rolagem horizontal
