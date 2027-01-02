## ADDED Requirements

### Requirement: Devolução libera o limite
Uma devolução no cartão SHALL diminuir o usado no valor dela, na fatura em que caiu, e o crédito levado à próxima fatura SHALL continuar liberando o limite. Excluir a devolução SHALL ocupar o limite de novo.

#### Scenario: Estorno numa fatura aberta
- **WHEN** o limite é de R$ 5.000,00, há R$ 2.000,00 usados e entra um estorno de R$ 300,00 na fatura aberta
- **THEN** o disponível passa de R$ 3.000,00 para R$ 3.300,00
