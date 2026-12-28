## MODIFIED Requirements

### Requirement: Totais dos proventos
O título do painel SHALL dizer até quando vão os proventos previstos. O texto logo abaixo SHALL mostrar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, e quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o título SHALL dizer o período, e o texto, o total recebido nele. Os valores SHALL ter centavos. O título MUST fazer sentido sozinho.

#### Scenario: Título completo
- **WHEN** faltam R$ 381,61 para receber, e o último pagamento é de agosto de 2028
- **THEN** o título diz "Seus proventos até agosto de 2028", e o texto começa com "Faltam R$ 381,61 para receber."

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o título diz "até agosto de 2028"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o texto mostra quanto foi recebido nos meses do gráfico

#### Scenario: Período no passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026 e há proventos a receber em 2027
- **THEN** o texto mostra quanto foi recebido de janeiro de 2025 a março de 2026

### Requirement: Valores dos proventos simulados
Cada coluna SHALL mostrar o ano, a média por mês e o total no ano, com o nome de cada valor. O total SHALL ser a soma dos 12 meses do ano, cada um calculado sobre o que estava investido no começo dele, e a média, o total dividido por 12. Os valores SHALL ter centavos. No celular, os valores SHALL ficar numa tabela abaixo das colunas.

#### Scenario: Dois valores em cada coluna
- **WHEN** a carteira é de R$ 1.000, com R$ 100 por mês, 12% de proventos, 0% de variação e sem reinvestir
- **THEN** a coluna do 2º ano mostra "R$ 27,50 média por mês" e "R$ 330,00 total no ano"

#### Scenario: Proventos no celular
- **WHEN** a pessoa abre os proventos da simulação no celular
- **THEN** a tabela abaixo das colunas mostra o ano, a média por mês e o total no ano de cada coluna

## ADDED Requirements

### Requirement: Centavos na ficha dos proventos
A ficha do gráfico dos proventos recebidos e a receber SHALL mostrar os dois valores do mês com centavos, sem arredondar.

#### Scenario: Provento quebrado
- **WHEN** o mês tem R$ 2,10 a receber
- **THEN** a ficha mostra "R$ 0,00" recebido e "R$ 2,10" a receber
