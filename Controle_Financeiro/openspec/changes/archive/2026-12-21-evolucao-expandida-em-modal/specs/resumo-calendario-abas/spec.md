## RENAMED Requirements

- FROM: `### Requirement: Abas Evolução, Transações e Cartões`
- TO: `### Requirement: Abas Transações e Cartões`

## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações" e "Cartões · R$ <total da fatura do Mês da fatura>", com o seletor de mês, o filtro de tipo e "Limpar" à direita. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

#### Scenario: Trocar de aba pelo teclado
- **WHEN** o foco está na aba "Visão geral" e o usuário aperta a seta para a direita
- **THEN** a aba "Transações" fica selecionada, recebe o foco e mostra a tela de transações do mês

#### Scenario: Abrir direto numa aba
- **WHEN** o usuário abre `/?aba=cartoes`
- **THEN** a aba "Cartões" está selecionada e a Fatura do mês aparece

#### Scenario: Total da fatura na aba
- **WHEN** a fatura do mês escolhido soma R$ 1.210,15
- **THEN** a aba mostra "Cartões · R$ 1.210"

#### Scenario: Link antigo da aba Evolução
- **WHEN** o usuário abre `/?aba=evolucao`
- **THEN** a aba "Visão geral" está selecionada e não existe aba "Evolução"

### Requirement: Abas Transações e Cartões
A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`. A caixinha com os dados do mês clicado SHALL aparecer no gráfico expandido e, no celular, no mini card.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico no modal
- **THEN** o Período muda para esse mês, o modal continua aberto e abre nele uma caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem ficar cortada, no celular e no computador
- **AND** a caixinha fecha com o botão de fechar, com Esc ou clicando fora dela, sem fechar o modal

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, toca num mês do mini card "Evolução · 6 meses" da Visão geral
- **THEN** o Período muda para esse mês e abre dentro do mini card a caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem sair do card
- **AND** ela fecha com o botão de fechar, com Esc ou clicando fora dela

#### Scenario: Toque confortável e sem cortes no celular
- **WHEN** o usuário usa o Resumo num celular de 360px a 414px de largura
- **THEN** os botões e links pequenos têm área de toque de pelo menos 40px, o mini gráfico mostra todos os meses sem rolagem e os rótulos do eixo de valores ficam numa linha só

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

### Requirement: Gráfico de evolução expandido em modal
O mini card "Evolução · N meses" SHALL ter um botão de ícone com `aria-label` "Expandir gráfico de evolução" e área de toque de pelo menos 40px. O botão SHALL abrir um modal (`role="dialog"`, `aria-modal`) com o gráfico Evolução financeira grande, com eixo em reais e dica ao passar o mouse. O modal MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo ao botão ao fechar. No celular ele SHALL ocupar a tela toda.

#### Scenario: Abrir o gráfico expandido
- **WHEN** o usuário clica em "Expandir gráfico de evolução" no mini card
- **THEN** abre o modal "Evolução financeira" com o gráfico grande, o eixo de valores em reais e os mesmos meses do mini card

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
O modal do gráfico expandido SHALL ter os campos "De" e "Até" (mês e ano) e os atalhos 3m, 6m, 12m, 24m e "Tudo". "De" MUST NOT ficar depois de "Até". "Até" segue a regra do Período: mês futuro só com lançamento. Não há limite para o passado. O período do modal MUST NOT mudar o do mini card. Com muitos meses, o gráfico SHALL rolar na horizontal, aberto nos mais recentes.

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
- **WHEN** o mini card está em 6 meses, o usuário escolhe 24m no modal e depois fecha
- **THEN** o mini card continua "Evolução · 6 meses"
