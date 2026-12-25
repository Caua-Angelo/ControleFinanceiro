## RENAMED Requirements

- FROM: `### Requirement: Resumo e últimas transações seguem o mês escolhido`
- TO: `### Requirement: Resumo segue o mês escolhido`

## MODIFIED Requirements

### Requirement: Mês atual selecionado por padrão
O seletor de período da tela principal SHALL abrir com o mês e o ano correntes selecionados, mesmo que outro mês tenha sido escolhido em uma visita anterior.

#### Scenario: Primeira abertura da tela
- **WHEN** o usuário abre a tela principal em 20/12/2026
- **THEN** o seletor mostra "Dezembro de 2026" selecionado
- **AND** os indicadores e o calendário consideram apenas dezembro de 2026

#### Scenario: Mês diferente escolhido antes
- **GIVEN** o usuário escolheu março de 2025 e saiu da tela
- **WHEN** ele volta à tela principal
- **THEN** o seletor mostra o mês corrente selecionado, e não março de 2025

### Requirement: Opção de todos os meses
O seletor SHALL manter a opção "Todos os meses", que remove o filtro de mês dos indicadores.

#### Scenario: Escolher todos os meses
- **WHEN** o usuário escolhe "Todos os meses"
- **THEN** os indicadores consideram lançamentos de qualquer mês

### Requirement: Resumo segue o mês escolhido
Os indicadores de receitas, despesas, investimentos e saldo SHALL considerar apenas o mês escolhido, com as mesmas regras de mês usadas hoje em cada um (no total de despesas, compras no cartão contam no mês da fatura e parcelas no mês de vencimento).

#### Scenario: Mês futuro com parcelas
- **GIVEN** o usuário tem duas parcelas de R$ 100,00 vencendo em março de 2027
- **WHEN** ele escolhe março de 2027
- **THEN** o indicador de despesas soma R$ 200,00

### Requirement: Escolher o Período clicando no gráfico Evolução financeira
Clicar (ou tocar) num mês do gráfico Evolução financeira SHALL escolher esse mês no seletor de Período, com o mesmo efeito do seletor: indicadores, calendário e Fatura do mês passam a mostrar aquele mês, e os dados do mês aparecem abaixo do gráfico. Mês futuro sem lançamento MUST NOT ser escolhido pelo gráfico.

#### Scenario: Clicar num mês do gráfico Evolução financeira
- **WHEN** o usuário está em dezembro de 2026 e clica na coluna de novembro de 2026
- **THEN** o Período passa a mostrar "Novembro de 2026", os indicadores e o calendário mostram novembro e a Fatura do mês muda para novembro de 2026

#### Scenario: Ver os dados do mês no celular
- **WHEN** o usuário toca na coluna de um mês numa tela de 390px
- **THEN** abaixo do gráfico aparecem Receitas, Despesas, Investimentos e o % da receita gasto daquele mês
- **AND** o gráfico rola para deixar o mês escolhido visível

#### Scenario: Mês futuro sem lançamento
- **WHEN** o usuário clica num mês futuro que não tem nenhum lançamento
- **THEN** o Período não muda
