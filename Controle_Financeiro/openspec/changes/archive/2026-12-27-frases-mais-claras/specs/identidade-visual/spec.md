## MODIFIED Requirements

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
- **THEN** Receitas aparece na cor do texto principal e o "Sobrou" em verde
