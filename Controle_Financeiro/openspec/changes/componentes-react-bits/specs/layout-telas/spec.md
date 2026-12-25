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
- **WHEN** o usuário vê o card "Evolução" da Visão geral em 3, 6 ou 12 meses
- **THEN** aparece a linha dos gastos, sem colunas, e nenhum mês fica cortado a partir de 360px

### Requirement: Botões de ação iguais nas listas
Os botões de ação das listas (Editar e Excluir) SHALL ter o mesmo tamanho e o mesmo estilo para a mesma ação em Transações e Cartões: contorno e fundo branco, roxo para Editar, vermelho para Excluir. Em Transações, "Excluir" enche de vermelho enquanto é segurado. No carnê das compras parceladas, Editar e Excluir SHALL ser botões de ícone com nome acessível. O fundo roxo cheio MUST ficar reservado à ação principal de cada tela e à próxima parcela a pagar.

#### Scenario: Editar e Excluir em telas diferentes
- **WHEN** o usuário compara o botão Editar de Cartões com o de Transações
- **THEN** os dois têm o mesmo tamanho, cor e formato, e o mesmo vale para Excluir

#### Scenario: Ação principal se destaca das ações da lista
- **WHEN** o usuário abre Cartões
- **THEN** o botão de cadastrar cartão tem fundo roxo cheio
- **AND** os botões Editar e Excluir da lista têm fundo branco com contorno roxo e vermelho
