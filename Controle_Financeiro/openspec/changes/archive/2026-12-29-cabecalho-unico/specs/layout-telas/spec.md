## ADDED Requirements

### Requirement: Cabeçalho e barra do Resumo numa faixa só
No Resumo, as abas e os filtros SHALL ficar dentro do cabeçalho do site, sem um card separado abaixo dele. A partir de 1800px de largura, logo, abas, filtros e menu SHALL ficar numa linha só. Abaixo disso, logo e menu SHALL ficar em cima, e abas e filtros embaixo, dentro do mesmo cabeçalho. Sobre o fundo escuro do cabeçalho, as abas, os filtros e as listas que eles abrem SHALL usar as cores do modo escuro, também no modo claro. As outras telas logadas MUST NOT mudar.

#### Scenario: Tela larga
- **WHEN** o usuário abre o Resumo numa janela de 1920px
- **THEN** o logo, as cinco abas, o olhinho, o seletor de mês, o filtro de tipo, "Limpar filtros", Perfil, Sair e o botão de tema aparecem numa linha só, no cabeçalho

#### Scenario: Notebook
- **WHEN** o usuário abre o Resumo numa janela de 1440px
- **THEN** o logo e o menu ficam na linha de cima do cabeçalho, e as abas e os filtros na de baixo, sem card separado

#### Scenario: Celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** o cabeçalho mostra o logo, o botão de tema e o menu em cima, as cinco abas numa linha e os filtros embaixo
- **AND** ao rolar a página, o cabeçalho sobe junto com ela

#### Scenario: Rolar no computador
- **WHEN** o usuário rola o Resumo numa janela de 1440px
- **THEN** o cabeçalho, com as abas e os filtros, continua preso no topo da tela

#### Scenario: Modo claro
- **WHEN** o usuário abre o Resumo no modo claro
- **THEN** o cabeçalho continua escuro, e as abas e os filtros dentro dele aparecem com as cores do modo escuro

#### Scenario: Outra tela
- **WHEN** o usuário abre o Perfil
- **THEN** o cabeçalho tem só o logo e o menu, como antes
