## MODIFIED Requirements

### Requirement: Linhas que pedem atenção
Pagamento de fatura, parcela de compra e linha de saldo SHALL vir desmarcados, com o motivo ao lado. O crédito na fatura do cartão que não é pagamento SHALL vir marcado como devolução no cartão, com a categoria da despesa mais recente de mesma descrição. Linhas com data futura MUST NOT poder ser escolhidas.

#### Scenario: Pagamento de fatura
- **WHEN** o extrato da conta tem "Pagamento de fatura"
- **THEN** a linha vem desmarcada e explica que as compras já contam no cartão

#### Scenario: Parcela
- **WHEN** a fatura tem "Notebook 2/10"
- **THEN** a linha vem desmarcada e sugere o cadastro de compra parcelada

#### Scenario: Estorno na fatura
- **WHEN** a fatura tem um crédito "Estorno Loja X" de R$ 90,00 e há uma despesa "Loja X" em "Roupas e acessórios"
- **THEN** a linha vem marcada como devolução no cartão, em "Roupas e acessórios"
