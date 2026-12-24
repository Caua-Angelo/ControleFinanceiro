# resumo-calendario-abas Specification Delta

## ADDED Requirements

### Requirement: Feriados no calendário
O calendário da Visão geral SHALL marcar os feriados bancários nacionais com o nome e diferenciar sábados e domingos dos dias úteis. Na lista do celular, o nome do feriado SHALL aparecer nos dias listados, e um feriado sem lançamento nem pagamento MUST NOT criar um dia na lista.

#### Scenario: Feriado na grade
- **WHEN** o mês escolhido é outubro de 2026
- **THEN** o dia 12 mostra "N. Sra. Aparecida", e o leitor de tela também anuncia o feriado

### Requirement: Pagamento da fatura no calendário
O calendário SHALL mostrar a fatura de cada cartão no dia de pagamento, com o nome do cartão e o total, num visual diferente do das compras. Ela SHALL aparecer nos filtros "Todos" e "Cartão", antes dos lançamentos do dia, e seguir o olhinho. Ela MUST NOT entrar nos totais nem na quantidade de lançamentos. Cartão sem compra na fatura MUST NOT aparecer.

#### Scenario: Fatura adiada
- **WHEN** o cartão Nubank vence no dia 10 e tem fatura em outubro de 2026
- **THEN** "Fatura Nubank" aparece no dia 13, e não no dia 10
- **AND** ao clicar no dia 13, a lista do dia informa que o vencimento era dia 10

#### Scenario: Fatura paga no mês seguinte
- **WHEN** a fatura de janeiro de 2027 vence no domingo, dia 31
- **THEN** ela aparece no calendário de fevereiro, no dia 1º, identificada como fatura de janeiro

#### Scenario: Totais iguais
- **WHEN** a fatura aparece no calendário
- **THEN** Despesas, Saldo final e a quantidade de lançamentos do mês continuam iguais
