## ADDED Requirements

### Requirement: Troca em círculo
O clique no botão de modo SHALL mostrar o modo novo num círculo que nasce no centro do botão e cresce até cobrir a tela, em 400 ms. Com `prefers-reduced-motion: reduce`, ou sem `document.startViewTransition` no navegador, a troca MUST ser na hora, sem animação.

#### Scenario: Trocar com animação
- **WHEN** a pessoa clica em "Usar modo escuro" num navegador com View Transitions e sem "reduzir movimento"
- **THEN** o modo escuro se espalha num círculo a partir do botão até o canto mais longe da tela
- **AND** a escolha é guardada no navegador e na conta, como antes

#### Scenario: Movimento reduzido
- **WHEN** o aparelho pede para reduzir o movimento e a pessoa troca o modo
- **THEN** a tela muda na hora, sem círculo

#### Scenario: Navegador sem View Transitions
- **WHEN** o navegador não tem `document.startViewTransition`
- **THEN** a tela muda na hora, sem erro
