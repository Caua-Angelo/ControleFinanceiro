## MODIFIED Requirements

### Requirement: Contraste legível
Todo texto da interface SHALL ter contraste de pelo menos 4,5:1 com o fundo, e textos grandes (18px ou mais, ou 14px em negrito) de pelo menos 3:1, conforme WCAG 2.1 AA. Nas etiquetas do calendário, a conta MUST considerar a cor do dia por baixo da etiqueta.

#### Scenario: Texto sobre o fundo escuro do cabeçalho
- **WHEN** o cabeçalho mostra os links do menu
- **THEN** o texto dos links tem contraste de pelo menos 4,5:1 com o fundo do cabeçalho

#### Scenario: Valor no calendário
- **WHEN** o calendário mostra uma entrada, uma saída ou um investimento num dia comum, num fim de semana ou num feriado
- **THEN** o valor tem contraste de pelo menos 4,5:1 com a etiqueta
