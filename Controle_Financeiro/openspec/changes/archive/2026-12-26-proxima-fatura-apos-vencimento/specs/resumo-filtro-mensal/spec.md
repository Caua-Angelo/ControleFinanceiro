## ADDED Requirements

### Requirement: Abrir no próximo mês depois do vencimento
Com a opção "Mostrar a próxima fatura depois do vencimento" ligada, o Período e o "Mês da fatura" SHALL abrir no mês seguinte quando já tiver passado o último dia de pagamento das faturas do mês corrente, e uma linha SHALL explicar a troca até a pessoa escolher um mês.

#### Scenario: Todas as faturas venceram
- **WHEN** a opção está ligada, hoje é 16/12/2026 e as faturas de dezembro venciam nos dias 10 e 15
- **THEN** a Visão geral, as Transações e os Cartões abrem em janeiro de 2027
- **AND** aparece "Não há mais fatura vencendo em dezembro, então você está vendo janeiro."

#### Scenario: No dia de pagar a última
- **WHEN** a opção está ligada, hoje é 15/12/2026 e as faturas vencem nos dias 10 e 15
- **THEN** as telas abrem em dezembro de 2026, sem a explicação

#### Scenario: Vencimento adiado
- **WHEN** a opção está ligada, hoje é 13/10/2026 e a única fatura do mês vencia no sábado, dia 10, e é paga no dia 13
- **THEN** as telas abrem em outubro de 2026

#### Scenario: Escolher outro mês
- **GIVEN** as telas abriram em janeiro de 2027
- **WHEN** a pessoa escolhe dezembro de 2026 no Período
- **THEN** as três telas ficam em dezembro de 2026, sem a explicação

### Requirement: Quando a próxima fatura não muda o mês
Com a opção desligada ou sem poder lê-la, sem cartão cadastrado ou sem lançamento no mês seguinte, a tela SHALL abrir no mês corrente. Cartão sem fatura no mês corrente MUST NOT segurar a troca; se nenhum tiver, SHALL valer o vencimento de todos.

#### Scenario: Cartão parado
- **WHEN** a opção está ligada, hoje é 11/12/2026, a única fatura do mês venceu no dia 10 e outro cartão, sem compras, vence no dia 15
- **THEN** as telas abrem em janeiro de 2027

#### Scenario: Nada lançado no mês seguinte
- **WHEN** as faturas de dezembro venceram e janeiro não tem nenhum lançamento
- **THEN** as telas abrem em dezembro de 2026

## MODIFIED Requirements

### Requirement: Mês atual selecionado por padrão
O seletor de período da tela principal SHALL abrir com o mês e o ano correntes selecionados, mesmo que outro mês tenha sido escolhido em uma visita anterior. A única exceção é a opção de mostrar a próxima fatura, descrita em "Abrir no próximo mês depois do vencimento".

#### Scenario: Primeira abertura da tela
- **WHEN** o usuário abre a tela principal em 20/12/2026
- **THEN** o seletor mostra "Dezembro de 2026" selecionado
- **AND** os indicadores e o calendário consideram apenas dezembro de 2026

#### Scenario: Mês diferente escolhido antes
- **GIVEN** o usuário escolheu março de 2025 e saiu da tela
- **WHEN** ele volta à tela principal
- **THEN** o seletor mostra o mês corrente selecionado, e não março de 2025

### Requirement: Limpar volta ao mês atual
O botão "Limpar" SHALL voltar o seletor para o mês em que a tela abre, que é o corrente ou, com a opção da próxima fatura, o seguinte, e o tipo de lançamento para "Todos os tipos".

#### Scenario: Limpar filtros
- **GIVEN** o usuário escolheu março de 2024 e o tipo "Despesas"
- **WHEN** ele clica em "Limpar"
- **THEN** o seletor mostra o mês corrente e o tipo volta para "Todos os tipos"

#### Scenario: Limpar com a próxima fatura
- **GIVEN** a tela abriu em janeiro de 2027 por causa da opção, e a pessoa escolheu dezembro de 2026
- **WHEN** ela clica em "Limpar"
- **THEN** o seletor volta para janeiro de 2027
