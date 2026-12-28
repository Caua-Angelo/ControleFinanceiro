## MODIFIED Requirements

### Requirement: Totais dos proventos
O título do painel SHALL dizer até quando vão os proventos previstos. O texto logo abaixo SHALL mostrar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, e quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o título SHALL dizer o período, e o texto, o total recebido nele. O título MUST fazer sentido sozinho.

#### Scenario: Título completo
- **WHEN** faltam R$ 382 para receber, e o último pagamento é de agosto de 2028
- **THEN** o título diz "Seus proventos até agosto de 2028", e o texto começa com "Faltam R$ 382 para receber."

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o título diz "até agosto de 2028"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o texto mostra quanto foi recebido nos meses do gráfico

#### Scenario: Período no passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026 e há proventos a receber em 2027
- **THEN** o texto mostra quanto foi recebido de janeiro de 2025 a março de 2026
