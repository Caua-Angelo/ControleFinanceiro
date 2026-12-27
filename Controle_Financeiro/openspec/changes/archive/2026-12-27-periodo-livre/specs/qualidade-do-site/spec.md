## MODIFIED Requirements

### Requirement: Números sobrepostos no gráfico da Análise
Todo PR SHALL abrir a Análise num navegador de verdade, no celular e no computador, com 3, 6, 12 e 24 meses e valores próximos do zero. O check `build` MUST reprovar o PR quando um número escrito cobrir outro número, um ponto ou o nome de um mês, ou quando não houver número no gráfico. SHALL conferir também que o nome de um mês não cobre outro nos gráficos da Análise e da aba Investimentos.

#### Scenario: Número em cima do mês
- **WHEN** uma mudança faz o número de agosto cobrir a palavra "ago"
- **THEN** o check `build` falha e diz qual número cobre qual texto, em que tela e período
