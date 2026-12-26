# identidade-visual Specification

## ADDED Requirements

### Requirement: Barras e contornos visíveis no card
Nos modos claro e escuro, barras, colunas e contornos coloridos SHALL ter contraste de pelo menos 3:1 com o fundo do card, e o texto dentro de uma barra, de pelo menos 4,5:1 com ela. A regra não vale para botões cheios nem para as colunas esmaecidas dos meses anteriores.

#### Scenario: Barras no modo escuro
- **WHEN** a pessoa abre a Visão geral ou a Análise no modo escuro
- **THEN** as barras de receita, despesa e investimento têm contraste de pelo menos 3:1 com o card

#### Scenario: Porcentagem dentro da barra de totais
- **WHEN** a barra de totais mostra "54% gasto" no modo escuro
- **THEN** o texto é azul-marinho, com contraste de pelo menos 4,5:1 com a barra
