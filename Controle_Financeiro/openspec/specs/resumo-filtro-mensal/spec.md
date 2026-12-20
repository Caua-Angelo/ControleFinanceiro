# resumo-filtro-mensal Specification

## Purpose

Define como o usuário escolhe o mês de referência na tela principal (Resumo financeiro) e como esse mês filtra os indicadores, as últimas transações e a fatura do cartão.

## Requirements

### Requirement: Mês atual selecionado por padrão
O seletor de período da tela principal SHALL abrir com o mês e o ano correntes selecionados, mesmo que outro mês tenha sido escolhido em uma visita anterior.

#### Scenario: Primeira abertura da tela
- **WHEN** o usuário abre a tela principal em 20/12/2026
- **THEN** o seletor mostra "Dezembro de 2026" selecionado
- **AND** os indicadores e as últimas transações consideram apenas dezembro de 2026

#### Scenario: Mês diferente escolhido antes
- **GIVEN** o usuário escolheu março de 2025 e saiu da tela
- **WHEN** ele volta à tela principal
- **THEN** o seletor mostra o mês corrente selecionado, e não março de 2025

### Requirement: Escolha livre de meses passados
O seletor SHALL permitir escolher qualquer mês anterior ao mês corrente, de qualquer ano, tenha ou não lançamentos nele.

#### Scenario: Mês de um ano anterior
- **WHEN** o usuário navega até 2023 e escolhe maio
- **THEN** maio de 2023 fica selecionado e os indicadores mostram os valores desse mês

#### Scenario: Mês passado sem lançamentos
- **WHEN** o usuário escolhe um mês passado sem nenhum lançamento
- **THEN** o mês fica selecionado e os indicadores mostram R$ 0,00

### Requirement: Meses futuros só com lançamento
Um mês posterior ao corrente SHALL ficar disponível somente se o usuário logado tiver nele uma receita, uma despesa, um investimento, uma compra no cartão cujo mês de fatura seja esse mês ou uma parcela com vencimento nesse mês. Os demais meses futuros MUST aparecer desabilitados.

#### Scenario: Parcela futura habilita o mês
- **GIVEN** o usuário tem uma compra parcelada com parcela vencendo em março de 2027
- **WHEN** ele abre o seletor no ano de 2027
- **THEN** março de 2027 está habilitado

#### Scenario: Compra no cartão após o fechamento
- **GIVEN** um cartão com dia de fechamento 10 e uma despesa nele em 15/01/2027
- **WHEN** o usuário abre o seletor
- **THEN** fevereiro de 2027 está habilitado, porque é o mês da fatura

#### Scenario: Receita com data futura
- **GIVEN** o usuário cadastrou uma receita com data 05/01/2027
- **WHEN** ele abre o seletor
- **THEN** janeiro de 2027 está habilitado

#### Scenario: Mês futuro sem lançamento
- **GIVEN** o usuário não tem nada lançado em abril de 2027
- **WHEN** ele abre o seletor no ano de 2027
- **THEN** abril de 2027 aparece desabilitado e não pode ser escolhido

#### Scenario: Dica ao passar o mouse em mês indisponível
- **GIVEN** abril de 2027 aparece desabilitado no seletor
- **WHEN** o usuário passa o mouse sobre abril de 2027 ou chega nele pelo teclado
- **THEN** aparece uma dica discreta com o texto "Nenhum lançamento neste mês ainda"
- **AND** a dica some quando o mouse sai do mês ou o foco vai para outro lugar
- **AND** meses disponíveis, passados ou futuros, não mostram essa dica

#### Scenario: Ano futuro sem lançamento
- **GIVEN** o usuário não tem lançamentos em 2028 nem depois
- **WHEN** ele está vendo 2027 no seletor
- **THEN** a navegação para o ano seguinte está desabilitada

### Requirement: Meses disponíveis isolados por conta
Os meses futuros disponíveis SHALL ser calculados apenas a partir dos lançamentos do usuário autenticado, nunca de lançamentos de outras contas.

#### Scenario: Lançamento futuro de outra conta
- **GIVEN** outra conta tem uma parcela vencendo em junho de 2027 e o usuário logado não tem lançamentos nesse mês
- **WHEN** o usuário logado abre o seletor em 2027
- **THEN** junho de 2027 aparece desabilitado

### Requirement: Opção de todos os meses
O seletor SHALL manter a opção "Todos os meses", que remove o filtro de mês dos indicadores e das últimas transações.

#### Scenario: Escolher todos os meses
- **WHEN** o usuário escolhe "Todos os meses"
- **THEN** os indicadores e as últimas transações consideram lançamentos de qualquer mês

### Requirement: Limpar volta ao mês atual
O botão "Limpar" SHALL voltar o seletor para o mês corrente e o tipo de lançamento para "Todos os tipos".

#### Scenario: Limpar filtros
- **GIVEN** o usuário escolheu março de 2024 e o tipo "Despesas"
- **WHEN** ele clica em "Limpar"
- **THEN** o seletor mostra o mês corrente e o tipo volta para "Todos os tipos"

### Requirement: Resumo e últimas transações seguem o mês escolhido
Os indicadores de receitas, despesas, investimentos e saldo e a lista de últimas transações SHALL considerar apenas o mês escolhido, com as mesmas regras de mês usadas hoje em cada um (no total de despesas, compras no cartão contam no mês da fatura e parcelas no mês de vencimento).

#### Scenario: Mês futuro com parcelas
- **GIVEN** o usuário tem duas parcelas de R$ 100,00 vencendo em março de 2027
- **WHEN** ele escolhe março de 2027
- **THEN** o indicador de despesas soma R$ 200,00

### Requirement: Fatura do mês acompanha o seletor
Ao escolher um mês específico no seletor principal, o card "Fatura do mês" SHALL passar a mostrar a fatura desse mês. O campo "Mês da fatura" MUST continuar permitindo trocar o mês da fatura de forma independente.

#### Scenario: Escolher mês no seletor principal
- **WHEN** o usuário escolhe março de 2027 no seletor principal
- **THEN** o card "Fatura do mês" mostra "março de 2027" e os lançamentos dos cartões nesse mês

#### Scenario: Trocar só o mês da fatura
- **GIVEN** o seletor principal está em dezembro de 2026
- **WHEN** o usuário muda o campo "Mês da fatura" para janeiro de 2027
- **THEN** a fatura mostra janeiro de 2027 e o seletor principal continua em dezembro de 2026

#### Scenario: Todos os meses não mexe na fatura
- **GIVEN** a fatura está em dezembro de 2026
- **WHEN** o usuário escolhe "Todos os meses" no seletor principal
- **THEN** a fatura continua em dezembro de 2026
