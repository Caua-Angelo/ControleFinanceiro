## MODIFIED Requirements

### Requirement: Nome Octapod em todo texto de marca
Todo texto que identifica o site para o usuário SHALL usar o nome "Octapod": título da aba do navegador, cabeçalho, rodapé, tela de login e tela de cadastro. O nome "Controle Financeiro" MUST NOT aparecer em nenhuma tela.

#### Scenario: Título da aba
- **WHEN** o usuário abre qualquer página do site
- **THEN** a aba do navegador mostra um título que começa com "Octapod"

#### Scenario: Cabeçalho e rodapé das telas logadas
- **WHEN** o usuário logado abre o Resumo, Transações, Perfil ou Cartões
- **THEN** o cabeçalho e o rodapé mostram "Octapod"
- **AND** o texto "Controle Financeiro" não aparece na página

#### Scenario: Login e cadastro
- **WHEN** o usuário abre a tela de login ou a de cadastro
- **THEN** o topo do formulário mostra o logo e o nome "Octapod"

### Requirement: Paleta única
As cores da interface (fundos, superfícies, textos, bordas, botões, foco e gráficos) SHALL vir da paleta do Octapod, definida em um único lugar. Uma mudança de cor na paleta MUST se refletir em todas as telas sem editar cada tela.

#### Scenario: Botão principal em telas diferentes
- **WHEN** o usuário vê o botão principal no login, em Transações e em Cartões
- **THEN** os três têm a mesma cor de fundo e a mesma cor ao passar o mouse

#### Scenario: Gráficos do Resumo
- **WHEN** o usuário abre o gráfico de evolução no Resumo
- **THEN** as linhas, os eixos e a legenda usam cores da paleta do Octapod

### Requirement: Mesmos destinos no menu do computador e do celular
O menu do celular SHALL oferecer os mesmos destinos do menu do computador: Perfil e Sair. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo, nem Categorias, porque a tela não existe mais.

#### Scenario: Cartões no celular
- **WHEN** o usuário abre o menu em uma tela estreita
- **THEN** aparecem "Perfil" e "Sair", e não aparecem "Resumo", "Transações", "Cartões" nem "Categorias"
- **AND** a tela de cartões é aberta pela aba "Cartões" do Resumo, no botão "Gerenciar cartões →"
