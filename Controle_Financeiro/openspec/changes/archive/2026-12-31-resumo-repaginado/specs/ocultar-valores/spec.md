## ADDED Requirements

### Requirement: Olhinho no cabeçalho
O botão de mostrar e esconder valores SHALL ficar no cabeçalho, à esquerda do botão de tema, em todas as telas logadas. A ordem de foco do teclado MUST seguir a ordem visual.

#### Scenario: Olhinho no cabeçalho
- **WHEN** a pessoa abre qualquer tela logada
- **THEN** o botão "Esconder valores" aparece à esquerda do botão de tema

## MODIFIED Requirements

### Requirement: Botão de mostrar e esconder valores
O cabeçalho das telas logadas SHALL exibir um botão com ícone de olho que alterna entre valores visíveis e valores escondidos. O botão MUST ter `aria-label` e `title` que descrevem a ação do próximo clique ("Esconder valores" quando visíveis, "Mostrar valores" quando escondidos) e MUST indicar o estado com `aria-pressed`.

#### Scenario: Esconder valores
- **WHEN** os valores estão visíveis e a pessoa clica no botão "Esconder valores"
- **THEN** todos os valores em dinheiro da tela passam a aparecer como `R$ ••••`
- **AND** o botão passa a mostrar o olho riscado, com o rótulo "Mostrar valores"

#### Scenario: Mostrar valores de novo
- **WHEN** os valores estão escondidos e a pessoa clica no botão "Mostrar valores"
- **THEN** os valores em dinheiro voltam a aparecer formatados em reais

## REMOVED Requirements

### Requirement: Posição do olhinho na barra
**Reason**: O topo foi redesenhado.
**Migration**: Substituído por "Olhinho no cabeçalho".
