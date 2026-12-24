## MODIFIED Requirements

### Requirement: Colunas do gráfico de evolução juntas e com a mesma largura
No gráfico Evolução financeira e no mini card "Evolução" da Visão geral, Investimentos SHALL aparecer numa barra separada ao lado da coluna de receita e despesa, com a mesma largura dela. No gráfico Evolução financeira, as colunas dos meses SHALL ficar próximas, sem esticar pela largura toda do card.

#### Scenario: Investimento do lado da coluna
- **WHEN** um mês tem receita e investimento
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa

#### Scenario: Poucos meses num card largo
- **WHEN** o gráfico mostra 6 meses no computador
- **THEN** as colunas ficam juntas no centro do card, em vez de espalhadas pela largura toda

#### Scenario: Mesma largura no mini gráfico
- **WHEN** o usuário vê o mini card "Evolução" da Visão geral em 3, 6 ou 12 meses
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa, sem cortar nenhum mês a partir de 360px
