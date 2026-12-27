## ADDED Requirements

### Requirement: Dica do gráfico de fatura por mês
Passar o mouse num mês do gráfico "Fatura total por mês" SHALL mostrar o mês e o valor da fatura e MUST NOT marcar a coluna inteira com um retângulo.

#### Scenario: Mouse em janeiro
- **WHEN** a pessoa passa o mouse em janeiro
- **THEN** aparece a dica com a fatura de janeiro, sem retângulo em volta da coluna
