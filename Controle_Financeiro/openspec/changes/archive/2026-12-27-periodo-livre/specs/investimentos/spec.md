## MODIFIED Requirements

### Requirement: Proventos recebidos e a receber por mês
Proventos são as Receitas da categoria "Rendimentos". O gráfico SHALL ter um ponto por mês, de "De" até "Até", escolhidos livremente no passado ou no futuro. Os atalhos 3m, 6m, 12m e 24m SHALL mostrar tantos meses para trás e para a frente quanto o número deles, com 6m como padrão, e "Tudo", do primeiro ao último mês com provento ou investimento, incluindo o mês atual. A área SHALL ser cheia até o mês atual e tracejada depois dele. O provento com data até hoje SHALL contar como recebido, e o de data futura, como a receber. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Período de 6 meses
- **WHEN** hoje é 27 de dezembro de 2026 e o período é de 6 meses
- **THEN** o gráfico vai de junho de 2026 a junho de 2027

#### Scenario: Só o passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026
- **THEN** o gráfico mostra esses 15 meses, todos com a área cheia, e a linha começa em março de 2026

#### Scenario: Só o futuro
- **WHEN** hoje é dezembro de 2026 e a pessoa escolhe de fevereiro a agosto de 2027
- **THEN** o gráfico mostra esses 7 meses, todos tracejados, e a linha começa em fevereiro

### Requirement: Totais dos proventos
O painel SHALL destacar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, com o mês do último pagamento, e SHALL dizer quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o destaque SHALL ser o total recebido no período.

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o texto diz "até agosto de 2028"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o destaque mostra quanto foi recebido nos meses do gráfico

#### Scenario: Período no passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026 e há proventos a receber em 2027
- **THEN** o destaque mostra quanto foi recebido de janeiro de 2025 a março de 2026

## ADDED Requirements

### Requirement: Investimentos do período
"No que você investe" SHALL somar os investimentos com data até hoje nos meses do período escolhido, inclusive o mês atual, e SHALL dizer o primeiro e o último mês somados.

#### Scenario: Compra deste mês
- **WHEN** hoje é 27 de dezembro de 2026, o período é de 6 meses e há uma compra de R$ 500,00 no dia 10 de dezembro
- **THEN** a compra entra na soma, que diz "de jun/26 a dez/26"

#### Scenario: Período só no futuro
- **WHEN** o período escolhido começa depois do mês atual
- **THEN** o card diz que não há investimento no período
