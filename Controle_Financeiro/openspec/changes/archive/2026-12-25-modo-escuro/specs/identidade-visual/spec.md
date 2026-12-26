# identidade-visual Specification

## MODIFIED Requirements

### Requirement: Paleta única
As cores da interface (fundos, superfícies, textos, bordas, botões, foco e gráficos) SHALL vir da paleta do Octapod, definida em um único lugar, com um valor para o modo claro e outro para o escuro. Uma mudança de cor na paleta MUST se refletir em todas as telas sem editar cada tela.

#### Scenario: Botão principal em telas diferentes
- **WHEN** o usuário vê o botão principal no login, em Transações e em Cartões
- **THEN** os três têm a mesma cor de fundo e a mesma cor ao passar o mouse

#### Scenario: Gráficos do Resumo
- **WHEN** o usuário abre o gráfico de evolução no Resumo
- **THEN** as linhas, os eixos e a legenda usam cores da paleta do Octapod

#### Scenario: Cards no modo escuro
- **WHEN** o modo escuro está ligado
- **THEN** cards, janelas, campos, gráficos e avisos têm fundo escuro

### Requirement: Cores com significado financeiro
Receitas SHALL aparecer em verde, despesas em vermelho e investimentos em azul em cards, listas, gráficos e saldos. No card de totais da Visão geral, Receitas SHALL aparecer na cor do texto principal (azul-escuro no modo claro, quase branco no escuro), porque nele o verde é o que sobrou. Saldo negativo MUST aparecer em vermelho e saldo positivo em verde.

#### Scenario: Card de saldo negativo
- **WHEN** o saldo do período é negativo
- **THEN** o valor do saldo aparece em vermelho

#### Scenario: Investimento na lista
- **WHEN** a lista mostra um investimento
- **THEN** o valor aparece na cor de investimento, e não na de despesa

#### Scenario: Receitas no card de totais
- **WHEN** a pessoa abre a Visão geral
- **THEN** Receitas aparece na cor do texto principal e o Saldo final positivo em verde

### Requirement: Contraste legível
Nos modos claro e escuro, todo texto da interface SHALL ter contraste de pelo menos 4,5:1 com o fundo, e textos grandes (18px ou mais, ou 14px em negrito) de pelo menos 3:1, conforme WCAG 2.1 AA. Nas etiquetas do calendário, a conta MUST considerar a cor do dia por baixo da etiqueta.

#### Scenario: Texto sobre o fundo escuro do cabeçalho
- **WHEN** o cabeçalho mostra os links do menu
- **THEN** o texto dos links tem contraste de pelo menos 4,5:1 com o fundo do cabeçalho

#### Scenario: Valor no calendário
- **WHEN** o calendário mostra uma entrada, uma saída ou um investimento num dia comum, num fim de semana ou num feriado
- **THEN** o valor tem contraste de pelo menos 4,5:1 com a etiqueta
