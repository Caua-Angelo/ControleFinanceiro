## MODIFIED Requirements

### Requirement: Colunas do gráfico de evolução juntas e com a mesma largura
No gráfico Evolução financeira, Investimentos SHALL aparecer numa barra separada ao lado da coluna de receita e despesa, com a mesma largura dela. As colunas dos meses SHALL ficar próximas, sem esticar pela largura toda do card.

#### Scenario: Investimento do lado da coluna
- **WHEN** um mês tem receita e investimento
- **THEN** a barra azul de investimento tem a mesma largura da coluna de receita e despesa

#### Scenario: Poucos meses num card largo
- **WHEN** o gráfico mostra 6 meses no computador
- **THEN** as colunas ficam juntas no centro do card, em vez de espalhadas pela largura toda

#### Scenario: Mesma largura no mini gráfico
- **WHEN** o usuário vê a linha dos gastos do card "Resumo" em 3, 6 ou 12 meses
- **THEN** aparece a linha dos gastos, sem colunas, e nenhum mês fica cortado a partir de 360px
