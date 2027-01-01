# carteira-de-investimentos Specification

## ADDED Requirements

### Requirement: Carteira por ativo
O card "Sua carteira" SHALL ter uma linha por ativo que a pessoa ainda tem, com quantidade, preço médio, preço atual, quanto pagou, quanto vale hoje, ganho ou perda em dinheiro e em percentual, e proventos recebidos até hoje. Ativo todo vendido MUST NOT aparecer. Compras e vendas com data futura MUST NOT contar.

#### Scenario: Ativo com ganho
- **WHEN** a pessoa tem 300 ITSA4 pelas quais pagou R$ 3.220,00, e o preço atual é R$ 12,94
- **THEN** a linha mostra que vale hoje R$ 3.882,00 e "+R$ 662,00 (+20,6%)"

#### Scenario: Ativo todo vendido
- **WHEN** a pessoa vendeu todas as VALE3
- **THEN** VALE3 não aparece na carteira

### Requirement: Ativo sem preço ou sem quantidade
Ativo sem preço atual, ou com alguma compra ou venda sem quantidade, SHALL mostrar "–" no que não dá para calcular e SHALL contar nos totais pelo valor pago. O card MUST dizer quais ativos estão nesse caso e o motivo.

#### Scenario: Bitcoin
- **WHEN** a pessoa tem Bitcoin, que não tem preço na brapi
- **THEN** a linha mostra o valor pago, e o card diz que Bitcoin não tem preço atual e conta pelo valor pago

#### Scenario: Compra sem quantidade
- **WHEN** uma compra de PETR4 não tem quantidade
- **THEN** a linha não mostra preço médio nem ganho, e o card diz que falta a quantidade de PETR4

### Requirement: Preço atual
A API SHALL buscar os preços na brapi e guardá-los por 30 minutos durante o pregão, servindo todas as contas com a mesma busca. Fora do pregão, o preço guardado SHALL valer até o próximo. A rota MUST exigir login, e nenhum dado da pessoa MUST ir para a brapi. O card SHALL dizer o dia e a hora dos preços.

#### Scenario: Duas pessoas no mesmo horário
- **WHEN** duas contas abrem a aba com 10 minutos de diferença, durante o pregão
- **THEN** a API consulta a brapi uma vez só

#### Scenario: Brapi fora do ar
- **WHEN** a brapi não responde e há preços guardados
- **THEN** a carteira mostra os últimos preços, com o dia e a hora deles

#### Scenario: Nenhum preço guardado
- **WHEN** a brapi não responde e não há preços guardados
- **THEN** a carteira mostra o valor pago e avisa que os preços não carregaram

#### Scenario: Conta em outra moeda
- **WHEN** a moeda da conta não é o real
- **THEN** a carteira não mostra o preço atual

### Requirement: Números do topo
A aba SHALL mostrar quatro números: quanto a carteira vale hoje, o ganho ou a perda sobre o que a pessoa pagou, os proventos recebidos nos últimos 12 meses e o lucro ou o prejuízo nas vendas calculadas. Eles MUST NOT mudar com o período escolhido.

#### Scenario: Trocar o período
- **WHEN** a pessoa troca o período da aba
- **THEN** o gráfico muda e os quatro números continuam iguais

### Requirement: Lista de vendas
O card "Vendas" SHALL listar as vendas, da mais nova para a mais antiga, com a data, o valor vendido, o valor pago e o lucro ou o prejuízo. Venda sem cálculo SHALL mostrar "Sem cálculo" e MUST NOT entrar no lucro do topo. Sem nenhuma venda, o card MUST NOT aparecer.

#### Scenario: Venda com prejuízo
- **WHEN** a pessoa vendeu por R$ 962,00 cotas que custaram R$ 984,67
- **THEN** a linha mostra "Prejuízo de R$ 22,67"

#### Scenario: Venda sem quantidade
- **WHEN** uma venda não tem quantidade
- **THEN** a linha mostra "Sem cálculo"
