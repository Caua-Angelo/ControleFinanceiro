## ADDED Requirements

### Requirement: Gastos de uma categoria em modal
Cada categoria do card "Gastos por categoria" SHALL ser um botão que abre um modal com os gastos dela no Período, do maior para o menor. O modal SHALL mostrar o total, a quantidade e a % da categoria e, em cada gasto, a descrição, a data e o valor. A soma dos gastos MUST ser igual ao valor da categoria no card.

#### Scenario: Abrir uma categoria
- **WHEN** "Mercado" tem uma feira de R$ 620,00 e uma padaria de R$ 30,00 no mês, e a pessoa clica em "Mercado"
- **THEN** abre o modal "Mercado" com o total de R$ 650,00, a feira primeiro e a padaria depois, cada uma com a data e o valor

#### Scenario: Valores escondidos
- **WHEN** o olhinho está fechado
- **THEN** o modal mostra as descrições e as datas, sem os valores nem a %

### Requirement: Cartão e parcela nos gastos da categoria
No modal de gastos da categoria, compra no cartão SHALL mostrar a data da compra e o cartão, e parcela SHALL mostrar o número dela, o vencimento e o cartão.

#### Scenario: Parcela
- **WHEN** a categoria tem a segunda de três parcelas de um sofá, que vence em 17/12/2026
- **THEN** o gasto mostra "Sofá", "Parcela 2 de 3", o vencimento e o valor da parcela

#### Scenario: Compra no cartão do mês anterior
- **WHEN** uma compra de 29/11 no Nubank caiu na fatura de dezembro
- **THEN** ela aparece em dezembro com a data 29/11 e o nome do cartão

### Requirement: Fechar o modal de gastos da categoria
O modal de gastos da categoria MUST fechar pelo X, por Esc e por clique fora, prender o foco e devolvê-lo à categoria ao fechar.

#### Scenario: Fechar
- **WHEN** a pessoa clica no X, clica fora ou aperta Esc
- **THEN** o modal fecha e o foco volta para a categoria clicada
