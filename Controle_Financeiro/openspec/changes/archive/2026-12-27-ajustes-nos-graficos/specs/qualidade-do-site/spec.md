## ADDED Requirements

### Requirement: Números sobrepostos no gráfico da Análise
Todo PR SHALL abrir a Análise num navegador de verdade, no celular e no computador, com 3, 6 e 12 meses e valores próximos do zero. O check `build` MUST reprovar o PR quando um número escrito cobrir outro número, um ponto ou o nome de um mês, ou quando não houver número no gráfico.

#### Scenario: Número em cima do mês
- **WHEN** uma mudança faz o número de agosto cobrir a palavra "ago"
- **THEN** o check `build` falha e diz qual número cobre qual texto, em que tela e período
