# compras-parceladas Specification Delta

## ADDED Requirements

### Requirement: Dia de pagamento na folha do carnê
A data de cada folha do carnê SHALL ser o dia de pagamento em dia útil, pela mesma regra da fatura. Quando ela for diferente do vencimento, a folha SHALL mostrar também o vencimento original. A parcela MUST continuar no mês do vencimento original em totais, filtros e gráficos.

#### Scenario: Parcela que vence no domingo
- **WHEN** a parcela vence em 10/01/2027, domingo
- **THEN** a folha mostra 11/01/2027 e informa que o vencimento é 10/01

#### Scenario: Parcela em dia útil
- **WHEN** a parcela vence em 10/02/2027, quarta-feira
- **THEN** a folha mostra só 10/02/2027
