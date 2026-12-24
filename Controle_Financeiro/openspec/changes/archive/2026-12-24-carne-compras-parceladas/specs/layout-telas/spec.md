## MODIFIED Requirements

### Requirement: Botões de ação iguais nas listas
Os botões de ação das listas (Editar e Excluir) SHALL ter o mesmo tamanho e o mesmo estilo para a mesma ação em Transações e Cartões: contorno e fundo branco, roxo para Editar, vermelho para Excluir. No carnê das compras parceladas, Editar e Excluir SHALL ser botões de ícone com nome acessível. O fundo roxo cheio MUST ficar reservado à ação principal de cada tela e à próxima parcela a pagar.

#### Scenario: Editar e Excluir em telas diferentes
- **WHEN** o usuário compara o botão Editar de Cartões com o de Transações
- **THEN** os dois têm o mesmo tamanho, cor e formato, e o mesmo vale para Excluir

#### Scenario: Ação principal se destaca das ações da lista
- **WHEN** o usuário abre Cartões
- **THEN** o botão de cadastrar cartão tem fundo roxo cheio
- **AND** os botões Editar e Excluir da lista têm fundo branco com contorno roxo e vermelho
