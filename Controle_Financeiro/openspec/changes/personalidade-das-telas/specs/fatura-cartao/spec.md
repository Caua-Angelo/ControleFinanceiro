## ADDED Requirements

### Requirement: Extrato em forma de cupom
O extrato do cartão SHALL parecer um cupom de papel: o nome do cartão e o dia de pagar no topo, uma compra por linha com data e valor, e o total no pé. Com muitas compras no computador, a lista SHALL rolar dentro do cupom e o total SHALL continuar à vista.

#### Scenario: Fatura com seis compras
- **WHEN** a pessoa abre no computador uma fatura com seis compras
- **THEN** as seis aparecem no cupom sem rolar a lista, e o pé mostra "Total · 6 compras" com o valor

#### Scenario: Fatura longa
- **WHEN** a fatura tem quarenta compras
- **THEN** a lista rola dentro do cupom, também pelo teclado, e o total continua visível
