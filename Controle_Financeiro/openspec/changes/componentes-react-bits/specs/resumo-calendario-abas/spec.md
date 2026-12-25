## ADDED Requirements

### Requirement: Linha dos gastos no card Evolução
O card "Evolução · N meses" da Visão geral SHALL mostrar uma linha com o gasto de cada mês, até o mês atual ou o mês escolhido, o que vier depois. Acima da linha SHALL aparecer o gasto do mês marcado e, abaixo dela, Receitas, Investimentos, % da receita gasto e "Sobrou no mês". Passar o mouse SHALL mostrar os números do mês sem mudar o Período. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Passar o mouse
- **WHEN** o usuário passa o mouse sobre outubro de 2026 na linha
- **THEN** o card mostra os números de outubro, e o Período continua o mesmo
- **AND** ao tirar o mouse, o card volta ao mês escolhido

#### Scenario: Nome de todos os meses
- **WHEN** o usuário vê a linha em 3, 6 ou 12 meses, no computador ou num celular de 360px
- **THEN** o nome de cada mês do gráfico aparece embaixo do seu ponto, sem um cobrir o outro, com o mês marcado em destaque

#### Scenario: Escolher o mês
- **WHEN** o usuário arrasta o dedo até novembro de 2026 e solta
- **THEN** o Período muda para novembro de 2026

#### Scenario: Escolher pelo teclado
- **WHEN** o foco está na linha, em novembro, e o usuário aperta a seta para a esquerda
- **THEN** o Período muda para outubro

## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>" e "Análise", com o seletor de mês, o filtro de tipo e "Limpar" à direita. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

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

#### Scenario: Abrir a análise
- **WHEN** o usuário abre `/?aba=analise`
- **THEN** a aba "Análise" está selecionada, com 3, 6 e 12 meses no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abas no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** "Visão geral", "Transações", "Cartões" e "Análise" aparecem na mesma linha, sem cortar nenhum nome

### Requirement: Abas Transações e Cartões
A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`. A caixinha com os dados do mês clicado SHALL aparecer no gráfico expandido.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico no modal
- **THEN** o Período muda para esse mês, o modal continua aberto e abre nele uma caixinha com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, sem ficar cortada, no celular e no computador
- **AND** a caixinha fecha com o botão de fechar, com Esc ou clicando fora dela, sem fechar o modal

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, escolhe um mês na linha do card "Evolução · 6 meses" da Visão geral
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

### Requirement: Filtro de investimentos
O filtro de tipo da barra do Resumo SHALL oferecer "Todos os tipos", "Receitas", "Despesas" e "Investimentos", numa lista com o visual do site, que abre e escolhe com o mouse, o dedo ou o teclado. Parcelas de compras parceladas são despesas e MUST entrar nos totais e no gráfico de evolução só com "Todos os tipos" ou "Despesas". A fatura do mês não muda com o filtro.

#### Scenario: Filtrar investimentos
- **WHEN** o mês tem receita de R$ 5.000,00, investimento de R$ 500,00 e uma parcela de R$ 200,00, e a pessoa escolhe "Investimentos"
- **THEN** os totais mostram Receitas R$ 0,00, Despesas R$ 0,00 e Investimentos R$ 500,00
- **AND** o calendário e a aba Transações mostram só o investimento

#### Scenario: Gráfico com filtro de receitas
- **WHEN** a pessoa escolhe "Receitas" num mês que tem parcela
- **THEN** o gráfico de evolução mostra despesa zero nesse mês

### Requirement: Quanto sobrou no mês
Os dados do mês, no mini card e na dica e na caixinha do gráfico expandido, SHALL mostrar "Sobrou no mês" junto do "% da receita gasto", com o valor de receitas menos despesas menos investimentos. O "% da receita gasto" MUST continuar considerando só despesas e receitas. Valor negativo SHALL aparecer com sinal de menos e em vermelho.

#### Scenario: Mês com sobra
- **WHEN** o mês tem R$ 6.200,00 de receitas, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** o mini card mostra "% da receita gasto" 47% e "Sobrou no mês" R$ 2.800,00

#### Scenario: Mês em que faltou dinheiro
- **WHEN** despesas e investimentos somam R$ 200,00 a mais que as receitas
- **THEN** "Sobrou no mês" mostra -R$ 200,00 em vermelho

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** "Sobrou no mês" mostra "R$ ••••", sem a cor vermelha

### Requirement: Cards da coluna lateral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar, nesta ordem: card "Evolução" com seletor 3m/6m/12m e a linha dos gastos por mês, o card "Gastos por categoria" e o card "Metas". A Visão geral MUST NOT ter cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Evolução", "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

## REMOVED Requirements

### Requirement: Dados do mês ao passar o mouse no mini card

**Reason**: O card mostra os números do mês marcado o tempo todo, então a dica e a caixinha não são mais necessárias.
**Migration**: O comportamento novo está em "Linha dos gastos no card Evolução". A caixinha continua no gráfico expandido.
