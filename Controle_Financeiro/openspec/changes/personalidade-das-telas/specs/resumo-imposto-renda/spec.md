## ADDED Requirements

### Requirement: Gastos iguais juntos
Dois ou mais gastos dedutíveis com o mesmo nome, no mesmo grupo, SHALL aparecer numa linha só, com a quantidade, o período e a soma dos marcados. A linha SHALL abrir para mostrar cada gasto. Juntar MUST NOT mudar os totais nem os arquivos.

#### Scenario: Sete compras na farmácia
- **WHEN** a pessoa tem sete gastos "Farmácia" de junho a dezembro
- **THEN** a tela mostra uma linha "Farmácia" com "7 gastos, de jun a dez" e a soma deles

#### Scenario: Desmarcar todos
- **WHEN** a pessoa desmarca a linha "Farmácia"
- **THEN** os sete saem do total

#### Scenario: Desmarcar um
- **WHEN** a pessoa abre a linha e desmarca só um gasto
- **THEN** só ele sai do total, e a marca da linha mostra que nem todos estão marcados

#### Scenario: Compra feita em outro ano
- **WHEN** um dos gastos do grupo foi comprado no ano anterior
- **THEN** o grupo já aparece aberto, com o aviso nesse gasto
