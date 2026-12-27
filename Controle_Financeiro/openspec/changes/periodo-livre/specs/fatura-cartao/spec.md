## ADDED Requirements

### Requirement: Período do gráfico de faturas
O gráfico "Fatura total por mês" SHALL ter o próprio botão de período, que abre nos últimos 6 meses e nos 4 seguintes que tiverem lançamento. "Até" SHALL aceitar mês futuro só com lançamento. Trocar o período da linha "Gastos por mês" MUST NOT mudar esse gráfico. Com muitos meses, ele SHALL rolar na horizontal.

#### Scenario: Faturas de um ano atrás
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Dezembro de 2025"
- **THEN** o gráfico mostra as 12 faturas de 2025
