## MODIFIED Requirements

### Requirement: Cores com significado financeiro
Receitas SHALL aparecer em verde, despesas em vermelho e investimentos em azul em cards, listas, gráficos e saldos. No card de totais da Visão geral, cada valor SHALL ter a mesma cor da sua parte na barra, e o que sobrou SHALL usar o verde das receitas. No modo escuro, essas cores SHALL ser `#86EFAC`, `#FCA5A5` e `#93C5FD`; no claro, os tons fortes da paleta, para manter o contraste. Saldo negativo MUST aparecer em vermelho e saldo positivo em verde.

#### Scenario: Card de saldo negativo
- **WHEN** o saldo do período é negativo
- **THEN** o valor do saldo aparece em vermelho

#### Scenario: Investimento na lista
- **WHEN** a lista mostra um investimento
- **THEN** o valor aparece na cor de investimento, e não na de despesa

#### Scenario: Receitas no card de totais
- **WHEN** a pessoa abre a Visão geral
- **THEN** Receitas e a parte "sobrou" da barra têm o mesmo verde, Despesas e "gasto" o mesmo vermelho, e Investimentos e "investido" o mesmo azul
