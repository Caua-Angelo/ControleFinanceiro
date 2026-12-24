## ADDED Requirements

### Requirement: Mesmo card de seção nas telas logadas
Cada bloco de conteúdo das telas logadas SHALL ser apresentado num card com fundo branco, borda, cantos arredondados e espaçamento interno iguais, e com o cabeçalho no mesmo formato: sobretítulo opcional, título, descrição opcional e ações à direita.

#### Scenario: Cada tipo de card com identidade própria
- **WHEN** o usuário abre o Resumo, Transações ou Cartões
- **THEN** cada card tem um selo de ícone ao lado do título, os formulários de cadastro têm uma faixa roxa no topo, a Fatura do mês tem cabeçalho escuro e os indicadores do Resumo têm fundo levemente tingido e faixa na cor de Receitas, Despesas e Investimentos
- **AND** todo texto continua com contraste de pelo menos 4,5:1

#### Scenario: Cartões com o mesmo card do Resumo
- **WHEN** o usuário abre Cartões
- **THEN** os blocos têm o mesmo fundo branco, borda e tamanho de título dos blocos do Resumo e de Transações

## MODIFIED Requirements

### Requirement: Mesma largura de conteúdo em todas as telas logadas
O Resumo, Transações, Cartões e Perfil SHALL usar a mesma largura máxima de conteúdo, de 1600px, centralizada, e o mesmo espaçamento lateral em cada faixa de largura de tela.

#### Scenario: Trocar de tela no computador
- **WHEN** o usuário, numa janela de 1440px, navega entre Resumo, Transações, Cartões e Perfil
- **THEN** a borda esquerda e a borda direita dos cards ficam na mesma posição nas quatro telas
- **AND** o conteúdo ocupa quase a largura toda da janela, com só uma margem estreita do fundo dos dois lados

### Requirement: Botões de ação iguais nas listas
Os botões de ação das listas (Editar, Excluir e Ver parcelas) SHALL ter o mesmo tamanho e o mesmo estilo para a mesma ação em Transações e Cartões: contorno e fundo branco, roxo para Editar e Ver parcelas, vermelho para Excluir. O fundo roxo cheio MUST ficar reservado à ação principal de cada tela.

#### Scenario: Editar e Excluir em telas diferentes
- **WHEN** o usuário compara o botão Editar de Cartões com o de Transações
- **THEN** os dois têm o mesmo tamanho, cor e formato, e o mesmo vale para Excluir

#### Scenario: Ação principal se destaca das ações da lista
- **WHEN** o usuário abre Cartões
- **THEN** o botão de cadastrar cartão tem fundo roxo cheio
- **AND** os botões Editar e Excluir da lista têm fundo branco com contorno roxo e vermelho

## REMOVED Requirements

### Requirement: Card de seção padrão
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Mesmo card de seção nas telas logadas".
