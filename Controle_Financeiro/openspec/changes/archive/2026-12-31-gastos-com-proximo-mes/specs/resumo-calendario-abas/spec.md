## MODIFIED Requirements

### Requirement: Gastos por mês na coluna lateral
O card "Gastos por mês" SHALL ser o primeiro da coluna lateral, com uma linha no roxo da marca e o botão de período, que aceita qualquer intervalo e abre nos últimos 6 meses mais o próximo. O próximo mês SHALL entrar só quando já tiver lançamento. Os atalhos SHALL terminar no mesmo mês que o período de abertura. Quando o período terminar no mês atual ou depois e o mês escolhido for ainda mais à frente, a linha SHALL ir até o escolhido. O valor de cada mês SHALL aparecer em cima da linha, sem centavos, seguindo o olhinho, com o mês escolhido em destaque. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Valores à vista
- **WHEN** dezembro está escolhido, em 6 meses, e novembro teve R$ 2.273,25 de gastos
- **THEN** a linha mostra o valor de cada mês, com 2.273 em cima de novembro e dezembro em destaque

#### Scenario: Próximo mês
- **WHEN** hoje é dezembro de 2026, há parcela em janeiro de 2027 e a pessoa abre a Visão geral
- **THEN** a linha vai de julho de 2026 a janeiro de 2027 e dezembro continua em destaque

#### Scenario: Próximo mês sem lançamento
- **WHEN** hoje é dezembro de 2026 e não há lançamento em janeiro de 2027
- **THEN** a linha vai de julho a dezembro de 2026

#### Scenario: Doze meses no celular
- **WHEN** a pessoa escolhe 12m num celular de 360px
- **THEN** o nome de todos os meses aparece e nenhum valor encosta em outro
- **AND** o valor que não couber some, menos o do mês escolhido

#### Scenario: Escolher o mês
- **WHEN** a pessoa clica em novembro na linha, ou aperta a seta para a esquerda em dezembro
- **THEN** o Período muda para novembro de 2026

#### Scenario: Período antigo
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Junho de 2025"
- **THEN** a linha mostra esses 6 meses, sem ir até o mês atual

#### Scenario: Muitos meses
- **WHEN** o período tem 36 meses
- **THEN** a linha mostra os 36 pontos e só os nomes de mês e valores que cabem, com o ano nos nomes
