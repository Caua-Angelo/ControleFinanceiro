## MODIFIED Requirements

### Requirement: Cards da coluna lateral
Ao lado do calendário (abaixo no celular) a Visão geral SHALL mostrar, nesta ordem: card "Gastos por mês" com seletor 3m/6m/12m e a linha dos gastos por mês, o card "Gastos por categoria" e o card "Metas". A Visão geral MUST NOT ter cards de fatura do mês nem de últimas transações: a fatura fica na aba "Cartões" e no calendário, e as transações, na aba "Transações".

#### Scenario: Cards da coluna
- **WHEN** a pessoa abre a Visão geral
- **THEN** a coluna lateral mostra "Gastos por mês", "Gastos por categoria" e "Metas", nesta ordem
- **AND** não aparecem os cards "Fatura" e "Últimas transações"

### Requirement: Linha dos gastos no card Evolução
O card "Gastos por mês" da Visão geral SHALL mostrar uma linha com o gasto de cada mês, até o mês atual ou o mês escolhido, o que vier depois. Passar o mouse ou arrastar até outro mês SHALL mostrar os gastos e a sobra dele, sem mudar o Período nem a altura do card. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Passar o mouse
- **WHEN** o usuário passa o mouse sobre outubro de 2026 na linha
- **THEN** o card mostra os gastos e a sobra de outubro, e o Período continua o mesmo
- **AND** ao tirar o mouse, o card volta à frase do mês com mais gastos

#### Scenario: Nome de todos os meses
- **WHEN** o usuário vê a linha em 3, 6 ou 12 meses, no computador ou num celular de 360px
- **THEN** o nome de cada mês do gráfico aparece embaixo do seu ponto, sem um cobrir o outro, com o mês marcado em destaque

#### Scenario: Escolher o mês
- **WHEN** o usuário arrasta o dedo até novembro de 2026 e solta
- **THEN** o Período muda para novembro de 2026

#### Scenario: Escolher pelo teclado
- **WHEN** o foco está na linha, em novembro, e o usuário aperta a seta para a esquerda
- **THEN** o Período muda para outubro

## ADDED Requirements

### Requirement: Card dos gastos sem repetir o Resumo
Acima da linha do card "Gastos por mês" SHALL aparecer uma frase com o mês de mais gastos do período e o valor dele; se for o mês escolhido, a frase MUST NOT repetir o valor, que já está no card "Resumo". Sem gastos no período, a frase SHALL dizer isso. O card MUST NOT repetir despesas, receitas, investimentos, % da receita gasto nem a sobra do mês escolhido.

#### Scenario: Mês com mais gastos
- **WHEN** dezembro está escolhido e agosto foi o mês de mais gastos, com R$ 3.745,00
- **THEN** o card diz que agosto foi o mês com mais gastos, com R$ 3.745,00
- **AND** os totais de dezembro aparecem só no card "Resumo de dezembro"

#### Scenario: Mês escolhido é o de mais gastos
- **WHEN** o mês escolhido é o de mais gastos do período
- **THEN** o card diz isso sem repetir o valor
