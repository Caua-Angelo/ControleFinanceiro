## MODIFIED Requirements

### Requirement: Totais dos proventos
O painel SHALL destacar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, com o mês do último pagamento, e SHALL dizer quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o destaque SHALL ser o total recebido no período. O título MUST fazer sentido sem o texto de baixo, e o texto de baixo SHALL ter frases completas.

#### Scenario: Título completo
- **WHEN** faltam R$ 382 em proventos a receber
- **THEN** o título diz "Você vai receber R$ 382 em proventos"

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o texto diz "até agosto de 2028"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o destaque mostra quanto foi recebido nos meses do gráfico

#### Scenario: Período no passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026 e há proventos a receber em 2027
- **THEN** o destaque mostra quanto foi recebido de janeiro de 2025 a março de 2026
