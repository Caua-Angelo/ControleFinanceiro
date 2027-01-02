## MODIFIED Requirements

### Requirement: Gasto do mês por categoria
O gasto de cada categoria SHALL seguir a mesma regra do total de Despesas: compra no cartão conta no mês da fatura, parcela conta no mês em que vence, paga ou não, e devolução diminui o gasto da categoria no mês em que conta.

#### Scenario: Compra depois do fechamento
- **WHEN** uma compra de mercado no cartão é feita depois do fechamento de dezembro
- **THEN** ela conta no orçamento de janeiro

#### Scenario: Compra parcelada
- **WHEN** uma compra de R$ 300,00 em 3 vezes está na categoria "Casa"
- **THEN** cada mês conta R$ 100,00 em "Casa"

#### Scenario: Devolução dentro do limite
- **WHEN** o limite de "Roupas e acessórios" é R$ 300,00, a pessoa gastou R$ 350,00 e devolveu uma peça de R$ 100,00 no mesmo mês
- **THEN** a categoria mostra R$ 250,00 gastos e R$ 50,00 restantes
