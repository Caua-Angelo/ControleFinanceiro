## MODIFIED Requirements

### Requirement: Mesmo valor do site
O valor e a data do lembrete MUST ser iguais aos da aba Cartões no momento do envio, com as devoluções e o crédito da fatura anterior.

#### Scenario: Compra depois do fechamento
- **WHEN** o cartão fecha no dia 3 e há uma compra no dia 5
- **THEN** ela conta na fatura do mês seguinte, no e-mail e no site

#### Scenario: Fatura com estorno
- **WHEN** a fatura tem R$ 800,00 em compras e um estorno de R$ 120,00
- **THEN** o e-mail mostra R$ 680,00 a pagar, como o site

#### Scenario: Fatura só com crédito
- **WHEN** as devoluções de uma fatura passam das compras
- **THEN** nenhum lembrete é enviado para essa fatura
