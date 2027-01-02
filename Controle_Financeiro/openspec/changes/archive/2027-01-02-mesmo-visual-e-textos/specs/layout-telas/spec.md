# layout-telas

## ADDED Requirements

### Requirement: Lista vazia, carregando e páginas iguais
Uma lista vazia SHALL mostrar, sem caixa em volta, uma frase em destaque e, quando ajudar, outra com o próximo passo. Enquanto os dados não chegam, SHALL aparecer "Carregando...", com o espaço do conteúdo reservado. Listas longas SHALL usar o mesmo rodapé, com o que está na tela, a quantidade por página, "Anterior" e "Próxima". O rodapé MUST NOT aparecer quando tudo cabe em 10 itens, a menor página.

#### Scenario: Conta sem cartões e sem metas
- **WHEN** a pessoa sem cartões e sem metas abre "Gerenciar cartões" e a Visão geral
- **THEN** as duas mensagens têm o mesmo formato, sem caixa

#### Scenario: Muitos cartões
- **WHEN** a conta tem 12 cartões
- **THEN** "Gerenciar cartões" mostra 10 e o mesmo rodapé de Transações

#### Scenario: Poucos itens
- **WHEN** a lista tem 6 transações
- **THEN** o rodapé com as páginas não aparece

## MODIFIED Requirements

### Requirement: Listas em linhas
As listas de Transações, Todo mês, compras parceladas e Gerenciar cartões SHALL mostrar cada item numa linha, separada da seguinte por uma linha fina, sem caixa em volta. A compra parcelada escolhida SHALL ter um fundo leve. As seções do Perfil SHALL ser uma lista simples, com a seção aberta destacada por um fundo leve.

#### Scenario: Transações no computador
- **WHEN** a pessoa abre Transações numa janela de 1440px
- **THEN** cada transação ocupa uma linha, com Editar, Copiar e Excluir à direita

#### Scenario: Seção aberta no Perfil
- **WHEN** a pessoa abre "Senha" no Perfil
- **THEN** só "Senha" tem o fundo de destaque

#### Scenario: Gerenciar cartões
- **WHEN** a pessoa abre "Gerenciar cartões" com dois cartões
- **THEN** uma linha fina separa os dois, sem caixa em volta
