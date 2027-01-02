# resumo-calendario-abas

## ADDED Requirements

### Requirement: Período guardado no endereço
O período de cada lugar que tem o botão de período SHALL ficar no endereço da página e continuar escolhido depois de atualizá-la. Abrir o site sem período no endereço SHALL mostrar o padrão de cada lugar. Um período inválido no endereço MUST ser ignorado, e escolher um MUST NOT criar um passo no botão Voltar.

#### Scenario: Atualizar a página
- **WHEN** a pessoa escolhe 12m na Análise e atualiza a página
- **THEN** a Análise continua nos mesmos 12 meses

#### Scenario: Período inválido
- **WHEN** o endereço traz um período com o começo depois do fim
- **THEN** aparece o período padrão
