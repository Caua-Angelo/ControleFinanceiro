## MODIFIED Requirements

### Requirement: Dia de pagamento na Fatura do mês
O extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão: "Pagar até" com a data, inclusive no próprio dia, e "O prazo foi até" com a data depois que ele passar. Quando o dia de pagamento for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo. O extrato MUST NOT afirmar que a fatura foi paga ou está atrasada.

#### Scenario: Data adiada
- **WHEN** a pessoa abre no extrato, antes do dia de pagamento, a fatura de outubro de 2026 de um cartão que vence no dia 10
- **THEN** aparecem "Pagar até ter, 13/10" e o aviso de que o vencimento, dia 10, cai num sábado

#### Scenario: Data sem ajuste
- **WHEN** o vencimento cai em dia útil
- **THEN** aparece só o dia de pagamento, sem aviso

#### Scenario: No dia do pagamento
- **WHEN** hoje é 10/12/2026 e a fatura é paga em 10/12/2026
- **THEN** aparece "Pagar até qui, 10/12"

#### Scenario: Prazo que já passou
- **WHEN** hoje é 11/12/2026 e a fatura era paga até 10/12/2026
- **THEN** aparece "O prazo foi até qui, 10/12", e "Pagar até" não aparece
