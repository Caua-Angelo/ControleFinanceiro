## MODIFIED Requirements

### Requirement: Fatura com o valor cheio
A fatura do mês SHALL somar as compras no cartão daquela fatura e todas as parcelas que vencem no mês, pagas ou não, e descontar as devoluções no cartão daquela fatura, pela mesma regra de fechamento das compras. O mesmo valor MUST aparecer na aba "Cartões", no total por cartão, no gráfico por mês, no calendário e no lembrete por e-mail.

#### Scenario: Marcar uma parcela como paga
- **WHEN** a fatura de dezembro é de R$ 500,00 e a pessoa marca como paga uma parcela de R$ 100,00 desse mês
- **THEN** a fatura de dezembro continua em R$ 500,00 em todos os lugares

#### Scenario: Mês todo pago
- **WHEN** todas as parcelas de um mês antigo estão pagas
- **THEN** a fatura e a coluna do gráfico desse mês mostram o valor cheio

#### Scenario: Estorno na fatura
- **WHEN** a fatura de janeiro tem R$ 800,00 em compras e um estorno de R$ 120,00 que caiu antes do fechamento
- **THEN** a fatura de janeiro é de R$ 680,00 em todos os lugares, e o extrato mostra o estorno como linha negativa

## ADDED Requirements

### Requirement: Crédito na fatura
Quando as devoluções de uma fatura passarem das compras e parcelas dela, a fatura SHALL mostrar R$ 0,00 a pagar e "Crédito de R$ X para a próxima fatura". Esse crédito SHALL entrar como a linha "Crédito da fatura anterior" na fatura seguinte do mesmo cartão e passar adiante até acabar.

#### Scenario: Estorno maior que a fatura
- **WHEN** a fatura de fevereiro tem R$ 50,00 em compras e um estorno de R$ 200,00
- **THEN** fevereiro mostra R$ 0,00 a pagar e crédito de R$ 150,00
- **AND** a fatura de março, com R$ 400,00 em compras, fica em R$ 250,00
