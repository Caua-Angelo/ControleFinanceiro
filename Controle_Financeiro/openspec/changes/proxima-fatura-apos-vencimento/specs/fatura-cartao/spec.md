## ADDED Requirements

### Requirement: Abrir na próxima fatura
Com a opção "Mostrar a próxima fatura depois do vencimento" ligada, a aba "Cartões" SHALL abrir no mês seguinte quando nenhuma fatura do mês atual tiver dia de pagamento hoje ou depois, e SHALL explicar a troca. Com a opção desligada, sem cartão cadastrado ou enquanto a preferência não puder ser lida, a aba SHALL abrir no mês atual. Totais e calendário MUST NOT mudar por causa disso.

#### Scenario: Todas as faturas venceram
- **WHEN** a opção está ligada, hoje é 16/12/2026 e as faturas de dezembro venciam nos dias 10 e 15
- **THEN** a aba abre em janeiro de 2027 com "Não há mais fatura vencendo em dezembro. Esta é a próxima."

#### Scenario: Ainda falta uma
- **WHEN** a opção está ligada, hoje é 15/12/2026 e as faturas vencem nos dias 10 e 15
- **THEN** a aba abre em dezembro de 2026, sem a explicação

#### Scenario: Vencimento adiado
- **WHEN** a opção está ligada, hoje é 12/10/2026 e a única fatura do mês vencia no sábado, dia 10, e é paga no dia 13
- **THEN** a aba abre em outubro de 2026

#### Scenario: Opção desligada
- **WHEN** a opção está desligada e as faturas de dezembro já venceram
- **THEN** a aba abre em dezembro de 2026

### Requirement: Mês no nome da aba Cartões
Quando o app abrir sozinho no mês seguinte, o nome da aba SHALL mostrar o mês antes do valor, onde o valor já aparece.

#### Scenario: Valor de janeiro em dezembro
- **WHEN** a Visão geral está em dezembro e a aba Cartões abriu em janeiro, com fatura de R$ 1.668
- **THEN** a aba se chama "Cartões · jan R$ 1.668"
