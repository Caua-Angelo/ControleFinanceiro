# layout-telas Specification

## ADDED Requirements

### Requirement: Visão geral sem avisos do WAVE
Na Visão geral, nenhuma letra SHALL ter 10px ou menos, os valores grandes dos totais MUST NOT ser parágrafos, e nenhuma dica SHALL repetir um texto do próprio elemento.

#### Scenario: Medidor da meta
- **WHEN** a pessoa tem uma meta com prazo ou sem prazo
- **THEN** o número e o "%" do medidor têm pelo menos 11px

#### Scenario: Valores dos totais
- **WHEN** a pessoa avalia a Visão geral com o WAVE
- **THEN** os quatro valores dos totais não aparecem como possíveis títulos
