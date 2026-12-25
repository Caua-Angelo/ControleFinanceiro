## ADDED Requirements

### Requirement: Um seletor de mês na aba Cartões
Na aba Cartões, a barra de cima SHALL mostrar só as abas e o olhinho. O mês SHALL ser escolhido em "Mês da fatura". O Período escolhido antes MUST continuar valendo nas outras abas.

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões
- **THEN** só o seletor "Mês da fatura" aparece, sem o filtro de tipo nem o "Limpar"

#### Scenario: Voltar para a Visão geral
- **GIVEN** o Período está em novembro de 2026
- **WHEN** a pessoa abre Cartões, escolhe janeiro de 2027 em "Mês da fatura" e volta para a Visão geral
- **THEN** o Período continua em novembro de 2026
