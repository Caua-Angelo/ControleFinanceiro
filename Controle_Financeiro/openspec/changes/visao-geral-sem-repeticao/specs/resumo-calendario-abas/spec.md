## MODIFIED Requirements

### Requirement: Faixa de totais
O card "Resumo de <mês>" da Visão geral SHALL mostrar Receitas, Despesas, Investimentos e Saldo final, com os mesmos valores do Resumo, e a quantidade de lançamentos do mês. Receitas SHALL aparecer em azul-escuro e o Saldo final em verde, ou em vermelho quando for negativo. Os quatro totais SHALL ficar juntos à esquerda, em letra menor, logo abaixo da quantidade de lançamentos e em cima da barra da receita, e no celular, dois por linha.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** o card "Resumo de dezembro" mostra os três valores e o saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a parte gasta da barra da receita mostra 47%

### Requirement: Cards da coluna lateral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar, nesta ordem: o card "Gastos por categoria" e o card "Metas". A Visão geral MUST NOT ter o card "Evolução" nem cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

### Requirement: Card de totais sem pulo ao carregar
Enquanto os dados carregam, o card de totais SHALL guardar o lugar da barra da receita, dos botões e da linha dos gastos. Os botões que dependem dos dados SHALL aparecer desligados até poderem ser usados.

#### Scenario: Abrir a Visão geral no celular
- **WHEN** a pessoa abre a Visão geral numa tela de 390px e os dados ainda não chegaram
- **THEN** o card mostra os três botões e blocos claros no lugar da barra e da linha dos gastos
- **AND** quando os dados chegam, os totais ficam praticamente no mesmo lugar

### Requirement: Quanto sobrou no mês
Os dados do mês, na dica e na caixinha do gráfico expandido, SHALL mostrar "Sobrou no mês" junto do "% da receita gasto", com o valor de receitas menos despesas menos investimentos. O "% da receita gasto" MUST continuar considerando só despesas e receitas. Valor negativo SHALL aparecer com sinal de menos e em vermelho.

#### Scenario: Mês com sobra
- **WHEN** o mês tem R$ 6.200,00 de receitas, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** a dica do gráfico expandido mostra "% da receita gasto" 47% e "Sobrou no mês" R$ 2.800,00

#### Scenario: Mês em que faltou dinheiro
- **WHEN** despesas e investimentos somam R$ 200,00 a mais que as receitas
- **THEN** "Sobrou no mês" mostra -R$ 200,00 em vermelho

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** "Sobrou no mês" mostra "R$ ••••", sem a cor vermelha

### Requirement: Gráfico de evolução expandido em modal
A linha "Gastos por mês" do card "Resumo" SHALL ter um botão de ícone com `aria-label` "Expandir gráfico de evolução" e área de toque de pelo menos 40px. O botão SHALL abrir um modal (`role="dialog"`, `aria-modal`) com o gráfico Evolução financeira grande, com eixo em reais e dica ao passar o mouse. O modal MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo ao botão ao fechar. No celular ele SHALL ocupar a tela toda.

#### Scenario: Abrir o gráfico expandido
- **WHEN** o usuário clica em "Expandir gráfico de evolução" no card "Resumo"
- **THEN** abre o modal "Evolução financeira" com o gráfico grande, o eixo de valores em reais e os mesmos meses da linha

#### Scenario: Fechar o modal
- **WHEN** o modal está aberto, sem caixinha, e o usuário aperta Esc, clica no X ou clica fora do modal
- **THEN** o modal fecha e o foco volta ao botão "Expandir gráfico de evolução"

#### Scenario: Foco preso no modal
- **WHEN** o modal está aberto e o usuário aperta Tab no último elemento focável
- **THEN** o foco vai para o primeiro elemento focável do modal, sem sair dele

#### Scenario: Celular
- **WHEN** o usuário abre o gráfico expandido com 12 meses numa tela de 390px
- **THEN** o modal ocupa a tela toda e o gráfico rola na horizontal, com o eixo de valores e a legenda visíveis

### Requirement: Período livre no gráfico expandido
O modal do gráfico expandido SHALL ter os campos "De" e "Até" (mês e ano) e os atalhos 3m, 6m, 12m, 24m e "Tudo". "De" MUST NOT ficar depois de "Até". "Até" segue a regra do Período: mês futuro só com lançamento. Não há limite para o passado. O período do modal MUST NOT mudar o da linha "Gastos por mês". Com muitos meses, o gráfico SHALL rolar na horizontal, aberto nos mais recentes.

#### Scenario: Ver de três anos atrás
- **WHEN** hoje é dezembro de 2026 e o usuário escolhe De "Janeiro de 2024" e Até "Dezembro de 2026" no modal
- **THEN** o gráfico mostra os 36 meses de janeiro de 2024 a dezembro de 2026, com os valores de cada mês, e abre rolado nos meses mais recentes

#### Scenario: De depois de Até
- **WHEN** o Até é "Junho de 2026" e o usuário tenta escolher De "Agosto de 2026"
- **THEN** agosto de 2026 fica desabilitado no seletor De, e o período não muda

#### Scenario: Atalhos
- **WHEN** hoje é dezembro de 2026 e o usuário toca em 24m
- **AND** há parcela em março de 2027 e nenhum lançamento depois
- **THEN** De vira "Janeiro de 2025" e Até vira "Março de 2027", o último mês com lançamento entre dezembro e os 4 meses seguintes

#### Scenario: Tudo
- **WHEN** o primeiro lançamento é de março de 2023 e o usuário toca em "Tudo"
- **THEN** De vira "Março de 2023" e Até vira o último mês com lançamento

#### Scenario: Mini card não muda
- **WHEN** a linha está em 6 meses, o usuário escolhe 24m no modal e depois fecha
- **THEN** a linha continua em 6 meses

### Requirement: Abas Transações e Cartões
A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`. A caixinha com os dados do mês clicado SHALL aparecer no gráfico expandido.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico no modal
- **THEN** o Período muda para esse mês, o modal continua aberto e abre nele uma caixinha com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, sem ficar cortada, no celular e no computador
- **AND** a caixinha fecha com o botão de fechar, com Esc ou clicando fora dela, sem fechar o modal

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, escolhe um mês na linha dos gastos do card "Resumo"
- **THEN** o Período muda para esse mês e nenhuma caixinha abre, porque os números do mês já aparecem no próprio card

#### Scenario: Toque confortável e sem cortes no celular
- **WHEN** o usuário usa o Resumo num celular de 360px a 414px de largura
- **THEN** os botões e links pequenos têm área de toque de pelo menos 40px, a linha dos gastos cabe no card sem rolagem e os rótulos do eixo de valores ficam numa linha só

#### Scenario: Setas para o mês anterior e o próximo
- **WHEN** o usuário toca na seta ‹ ou › ao lado do seletor de mês (Período ou Mês da fatura)
- **THEN** o seletor vai para o mês anterior ou o próximo, virando o ano quando preciso
- **AND** a seta › fica desabilitada quando o próximo mês é futuro e sem lançamento, e as duas ficam desabilitadas em "Todos os meses"

#### Scenario: Mês futuro sem lançamento não abre a caixinha
- **WHEN** o usuário tenta escolher no gráfico um mês futuro sem lançamento
- **THEN** a caixinha não abre e o Período não muda

#### Scenario: Gerenciar cartões
- **WHEN** o usuário clica em "Gerenciar cartões →" na aba Cartões
- **THEN** a tela de cartões é aberta

## ADDED Requirements

### Requirement: Linha dos gastos no card Resumo
O card "Resumo" SHALL mostrar, à direita dos totais (embaixo deles no celular), a linha "Gastos por mês" com seletor 3m/6m/12m, até o mês atual ou o mês escolhido, o que vier depois. O valor de cada mês SHALL aparecer em cima da linha, sem centavos, seguindo o olhinho, com o mês escolhido em destaque. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Valores à vista
- **WHEN** dezembro está escolhido, em 6 meses, e novembro teve R$ 2.273,25 de gastos
- **THEN** a linha mostra os seis valores, com 2.273 em cima de novembro e dezembro em destaque

#### Scenario: Doze meses no celular
- **WHEN** a pessoa escolhe 12m num celular de 360px
- **THEN** o nome dos doze meses aparece e nenhum valor encosta em outro
- **AND** o valor que não couber some, menos o do mês escolhido

#### Scenario: Escolher o mês
- **WHEN** a pessoa clica em novembro na linha, ou aperta a seta para a esquerda em dezembro
- **THEN** o Período muda para novembro de 2026

## REMOVED Requirements

### Requirement: Histórico dos totais
**Reason**: As barrinhas repetiam a linha dos gastos, que agora fica no mesmo card.
**Migration**: Os gastos dos outros meses ficam na linha; os demais totais, no gráfico expandido.

### Requirement: Linha dos gastos no card Evolução
**Reason**: O card repetia os números do Resumo.
**Migration**: Substituído por "Linha dos gastos no card Resumo".
