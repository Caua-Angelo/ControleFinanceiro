## ADDED Requirements

### Requirement: Mês guardado no endereço
O mês escolhido no Período e em "Mês da fatura" SHALL ficar no endereço da página e continuar escolhido depois de atualizá-la. Abrir o Octapod sem mês no endereço SHALL mostrar o mês de abertura de sempre. Um mês inválido ou indisponível no endereço MUST ser ignorado. Escolher um mês MUST NOT criar um passo no botão Voltar.

#### Scenario: Atualizar a página
- **GIVEN** a pessoa escolheu novembro de 2026
- **WHEN** ela atualiza a página
- **THEN** novembro de 2026 continua escolhido

#### Scenario: Abrir pelo início
- **WHEN** a pessoa clica no logo ou abre o site de novo
- **THEN** aparece o mês corrente

#### Scenario: Mês inválido
- **WHEN** o endereço tem `mes=2026-99`
- **THEN** aparece o mês corrente
