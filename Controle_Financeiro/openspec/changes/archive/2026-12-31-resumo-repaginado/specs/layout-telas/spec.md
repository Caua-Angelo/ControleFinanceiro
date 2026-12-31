## ADDED Requirements

### Requirement: Cabeçalho só com navegação e conta
O cabeçalho das telas logadas SHALL ter o logo à esquerda e, à direita, o olhinho, o botão de tema e o menu da conta. No Resumo, as abas SHALL ficar dentro dele: a partir de 1280px, na mesma linha; abaixo disso, embaixo do logo. O mês e os filtros MUST NOT ficar no cabeçalho. Sobre o fundo escuro, as abas, a faixa do mês e as listas que eles abrem SHALL usar as cores do modo escuro, também no modo claro.

#### Scenario: Computador
- **WHEN** o usuário abre o Resumo numa janela de 1280px ou mais
- **THEN** o logo, as cinco abas, o olhinho, o botão de tema e o menu da conta aparecem numa linha só

#### Scenario: Celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** o cabeçalho mostra o logo, o olhinho, o botão de tema e o menu da conta em cima e as cinco abas numa linha embaixo
- **AND** ao rolar a página, o cabeçalho sobe junto com ela

#### Scenario: Rolar no computador
- **WHEN** o usuário rola o Resumo numa janela de 1440px
- **THEN** o cabeçalho, com as abas, continua preso no topo da tela

#### Scenario: Modo claro
- **WHEN** o usuário abre o Resumo no modo claro
- **THEN** o cabeçalho continua escuro, e as abas e a faixa do mês aparecem com as cores do modo escuro

#### Scenario: Outra tela
- **WHEN** o usuário abre o Perfil
- **THEN** o cabeçalho tem o logo, o olhinho, o botão de tema e o menu da conta, sem abas

## MODIFIED Requirements

### Requirement: Valores em reais não quebram
Um valor em reais (por exemplo "R$ 7.700,00") MUST aparecer inteiro numa só linha em qualquer card, nas larguras a partir de 360px.

#### Scenario: Indicadores do Resumo no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** Receitas, Despesas, Investimentos e Saldo aparecem com cada valor inteiro numa linha

#### Scenario: Total da fatura no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px com fatura de R$ 464,00
- **THEN** o total da fatura aparece inteiro numa linha

#### Scenario: Indicadores do Resumo no computador
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** os quatro indicadores aparecem lado a lado numa linha

### Requirement: Mesmo card de seção nas telas logadas
Cada bloco de conteúdo das telas logadas SHALL ser apresentado num card com fundo branco, sem borda, com sombra, cantos arredondados e espaçamento interno iguais, e com o cabeçalho no mesmo formato: sobretítulo opcional, título, descrição opcional e ações à direita.

#### Scenario: Cada tipo de card com identidade própria
- **WHEN** o usuário abre o Resumo, Transações ou Cartões
- **THEN** cada card tem um selo de ícone ao lado do título, os formulários de cadastro têm uma faixa roxa no topo, a Fatura do mês tem cabeçalho escuro e os indicadores do Resumo têm o valor na cor de Receitas, Despesas e Investimentos
- **AND** todo texto continua com contraste de pelo menos 4,5:1

#### Scenario: Cartões com o mesmo card do Resumo
- **WHEN** o usuário abre Cartões
- **THEN** os blocos têm o mesmo fundo branco, sem borda, e o mesmo tamanho de título dos blocos do Resumo e de Transações

## REMOVED Requirements

### Requirement: Cabeçalho e barra do Resumo numa faixa só
**Reason**: O topo foi redesenhado.
**Migration**: Substituído por "Cabeçalho só com navegação e conta".
