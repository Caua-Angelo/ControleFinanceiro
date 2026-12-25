## MODIFIED Requirements

### Requirement: Fatura com o valor cheio
A fatura do mês SHALL somar as compras no cartão daquela fatura e todas as parcelas que vencem no mês, pagas ou não. O mesmo valor MUST aparecer na aba "Cartões", no total por cartão, no gráfico por mês e no calendário.

#### Scenario: Marcar uma parcela como paga
- **WHEN** a fatura de dezembro é de R$ 500,00 e a pessoa marca como paga uma parcela de R$ 100,00 desse mês
- **THEN** a fatura de dezembro continua em R$ 500,00 em todos os lugares

#### Scenario: Mês todo pago
- **WHEN** todas as parcelas de um mês antigo estão pagas
- **THEN** a fatura e a coluna do gráfico desse mês mostram o valor cheio

### Requirement: Dia de pagamento na Fatura do mês
O extrato da aba "Cartões" SHALL mostrar o dia de pagamento de cada cartão. Quando ele for diferente do vencimento, o extrato SHALL mostrar também o vencimento original e o motivo.

#### Scenario: Data adiada
- **WHEN** a pessoa abre no extrato a fatura de outubro de 2026 de um cartão que vence no dia 10
- **THEN** aparecem "Pagar até ter, 13/10" e o aviso de que o vencimento, dia 10, cai num sábado

#### Scenario: Data sem ajuste
- **WHEN** o vencimento cai em dia útil
- **THEN** aparece só o dia de pagamento, sem aviso
