## ADDED Requirements

### Requirement: Menu de baixo no celular
Abaixo de 640px, todas as telas com o cabeçalho do site SHALL ter um menu fixo embaixo com "Geral", "Transações", o botão "+", "Cartões", "Análise" e "Invest.", nessa ordem. A aba aberta SHALL ficar marcada, também para o leitor de tela. O menu MUST NOT cobrir o fim da página, uma janela aberta nem um aviso, e SHALL sumir enquanto a pessoa digita num campo. Cada opção SHALL ter pelo menos 44px de altura.

#### Scenario: Trocar de aba com a página rolada
- **WHEN** a pessoa está no meio da Visão geral numa tela de 390px e toca em "Cartões"
- **THEN** a aba Cartões abre, e "Cartões" fica marcado no menu

#### Scenario: Cadastrar em qualquer aba
- **WHEN** a pessoa está em Investimentos no celular, toca no "+", preenche e salva
- **THEN** a transação é criada, e a aba Investimentos continua aberta

#### Scenario: Cadastrar a partir de outra tela
- **WHEN** a pessoa está no Perfil no celular e toca no "+"
- **THEN** a Visão geral abre com o cadastro de transação aberto

#### Scenario: Tela fora das abas
- **WHEN** a pessoa abre "Gerenciar cartões" no celular
- **THEN** o menu de baixo aparece, sem nenhuma opção marcada

#### Scenario: Fim da página
- **WHEN** a pessoa rola até o fim de uma tela no celular
- **THEN** o rodapé aparece inteiro acima do menu

#### Scenario: Digitar
- **WHEN** a pessoa toca no campo "Buscar" no celular
- **THEN** o menu some, e volta quando ela sai do campo

#### Scenario: Celular estreito
- **WHEN** a pessoa abre o site numa tela de 320px
- **THEN** os cinco nomes e o "+" aparecem inteiros, sem rolagem horizontal

### Requirement: Cada tela abre no topo
Trocar de aba ou abrir outra tela por um link do site SHALL mostrar a tela nova a partir do topo. Trocar o mês, o filtro ou a lista dentro da mesma aba MUST NOT mover a página para o topo.

#### Scenario: Trocar de aba
- **WHEN** a pessoa rola Transações até o meio e abre a Análise
- **THEN** a Análise aparece a partir do topo

#### Scenario: Abrir o Perfil
- **WHEN** a pessoa rola a Visão geral e abre o Perfil pelo menu da conta
- **THEN** o Perfil aparece a partir do topo

#### Scenario: Trocar o mês
- **WHEN** a pessoa está no meio da Visão geral e escolhe outro mês
- **THEN** a página não volta para o topo

## MODIFIED Requirements

### Requirement: Cabeçalho só com navegação e conta
O cabeçalho das telas logadas SHALL ter o logo à esquerda e, à direita, o olhinho, o botão de tema e o menu da conta. As cinco abas SHALL ficar nele em toda tela: a partir de 1280px, na mesma linha; de 640px a 1279px, embaixo do logo. Abaixo de 640px, elas MUST NOT aparecer nele. O mês e os filtros MUST NOT ficar no cabeçalho. As abas, a faixa do mês e as listas que eles abrem SHALL usar sempre as cores do modo escuro.

#### Scenario: Computador
- **WHEN** o usuário abre o Resumo numa janela de 1280px ou mais
- **THEN** o logo, as cinco abas, o olhinho, o botão de tema e o menu da conta aparecem numa linha só

#### Scenario: Celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** o cabeçalho mostra o logo, o olhinho, o botão de tema e o menu da conta, sem as abas
- **AND** ao rolar a página, o cabeçalho sobe junto com ela

#### Scenario: Rolar no computador
- **WHEN** o usuário rola o Resumo numa janela de 1440px
- **THEN** o cabeçalho, com as abas, continua preso no topo da tela

#### Scenario: Modo claro
- **WHEN** o usuário abre o Resumo no modo claro, no computador
- **THEN** o cabeçalho continua escuro, e as abas e a faixa do mês aparecem com as cores do modo escuro

#### Scenario: Outra tela
- **WHEN** o usuário abre o Perfil numa janela de 1366px
- **THEN** o cabeçalho mostra as cinco abas, nenhuma marcada, e clicar em "Cartões" abre a aba Cartões

#### Scenario: Tablet
- **WHEN** o usuário abre o Resumo numa tela de 768px
- **THEN** as cinco abas aparecem numa linha embaixo do logo, e não há menu de baixo
