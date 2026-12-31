## MODIFIED Requirements

### Requirement: Limpar volta ao mês atual
O botão "Limpar filtros", um × ao lado do mês que só aparece quando há filtro escolhido, SHALL voltar o seletor para o mês em que a tela abre, que é o corrente ou, com a opção da próxima fatura, o seguinte, e o tipo de lançamento para "Todos".

#### Scenario: Limpar filtros
- **GIVEN** o usuário escolheu março de 2024 e o tipo "Despesas"
- **WHEN** ele clica em "Limpar filtros"
- **THEN** o seletor mostra o mês corrente e o tipo volta para "Todos"

#### Scenario: Limpar com a próxima fatura
- **GIVEN** a tela abriu em janeiro de 2027 por causa da opção, e a pessoa escolheu dezembro de 2026
- **WHEN** ela clica em "Limpar filtros"
- **THEN** o seletor volta para janeiro de 2027

### Requirement: Um seletor de mês na aba Cartões
Na aba Cartões, a faixa do mês MUST NOT aparecer. O mês SHALL ser escolhido em "Mês da fatura". O Período escolhido antes MUST continuar valendo nas outras abas.

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões
- **THEN** só o seletor "Mês da fatura" aparece, sem o filtro de tipo nem o "Limpar filtros"

#### Scenario: Voltar para a Visão geral
- **GIVEN** o Período está em novembro de 2026
- **WHEN** a pessoa abre Cartões, escolhe janeiro de 2027 em "Mês da fatura" e volta para a Visão geral
- **THEN** o Período continua em novembro de 2026
