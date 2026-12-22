# Spec Delta

## ADDED Requirements

### Requirement: Posição do olhinho na barra
O botão de mostrar e esconder valores SHALL ficar imediatamente à esquerda do seletor de mês, na barra de abas e filtros do Resumo, em todas as abas. A ordem de foco do teclado MUST seguir a ordem visual.

#### Scenario: Olhinho antes do seletor de mês
- **WHEN** a pessoa abre o Resumo em qualquer aba
- **THEN** o botão "Esconder valores" aparece à esquerda do seletor de mês
- **AND** pelo teclado, o foco chega ao botão antes de chegar ao seletor de mês
