# carteira-de-investimentos Specification

## Purpose

Mostrar os ativos que a pessoa tem hoje, quanto valem, quanto renderam e o resultado de cada venda.

## Requirements

### Requirement: Carteira por ativo
O card "Sua carteira" SHALL ter uma linha por ativo que a pessoa ainda tem, com o logo, quantidade, preço médio, preço atual, variação, rentabilidade, proventos recebidos até hoje, saldo e % da carteira. A variação SHALL comparar o valor de hoje com o valor pago. A rentabilidade SHALL somar também todos os proventos já recebidos do ativo e o lucro ou o prejuízo das vendas dele, em % do valor pago. Ativo todo vendido, reserva de emergência e lançamento com data futura MUST NOT contar.

#### Scenario: Ativo com ganho
- **WHEN** a pessoa tem 300 ITSA4 pelas quais pagou R$ 3.220,00, recebeu R$ 59,80 de proventos, lucrou R$ 100,00 numa venda de ITSA4, e o preço atual é R$ 12,94
- **THEN** a linha mostra saldo de R$ 3.882,00, variação de 20,56% e rentabilidade de 25,52%

#### Scenario: Ativo todo vendido
- **WHEN** a pessoa vendeu todas as VALE3
- **THEN** VALE3 não aparece na carteira

#### Scenario: Ativo sem logo
- **WHEN** a brapi não tem o logo do ativo
- **THEN** aparecem as duas primeiras letras do nome no lugar

### Requirement: Resumo e ordem da carteira
O alto do card SHALL mostrar quantos ativos a pessoa tem, o valor total, a variação, a rentabilidade e "Proventos em 12 meses", em %, que é a mesma taxa da conta usada na Simulação. Sem histórico para a taxa, ela SHALL mostrar "–". Eles MUST NOT mudar com o período escolhido. Cada coluna SHALL ordenar as linhas ao ser clicada, e a carteira SHALL abrir do maior saldo para o menor.

#### Scenario: Trocar o período
- **WHEN** a pessoa troca o período da aba
- **THEN** o gráfico muda e a carteira continua igual

#### Scenario: Taxa dos proventos
- **WHEN** a pessoa recebeu R$ 600,00 de proventos em 12 meses, com média de R$ 10.000,00 investidos neles
- **THEN** o resumo mostra "Proventos em 12 meses" com 6,0%

#### Scenario: Ordenar por rentabilidade
- **WHEN** a pessoa clica em "Rentabilidade"
- **THEN** as linhas ficam da maior para a menor, e outro clique inverte

### Requirement: Explicação no "i"
O card SHALL explicar o que são variação, rentabilidade e proventos em 12 meses num "i" ao lado de cada um. A explicação MUST NOT ficar sempre à vista: ela SHALL aparecer com o mouse em cima, no toque ou no foco do teclado, e SHALL fechar ao sair, ao tocar fora e no Esc.

#### Scenario: Mouse no "i" da rentabilidade
- **WHEN** a pessoa coloca o mouse em cima do "i" de "Rentabilidade"
- **THEN** aparece que ela soma a variação do preço, os proventos recebidos e o lucro das vendas

#### Scenario: Leitor de tela
- **WHEN** o foco chega ao "i"
- **THEN** o leitor lê o nome e a explicação

### Requirement: Ativo sem preço ou sem quantidade
Ativo sem preço atual, ou com alguma compra ou venda sem quantidade, SHALL mostrar "–" no que não dá para calcular e SHALL contar nos totais pelo valor pago. O "i" ao lado da hora dos preços MUST dizer quais ativos estão nesse caso e o motivo.

#### Scenario: Bitcoin
- **WHEN** a pessoa tem Bitcoin, que não tem preço na brapi
- **THEN** a linha mostra o valor pago, e o "i" diz que Bitcoin não tem preço atual e conta pelo valor pago

#### Scenario: Compra sem quantidade
- **WHEN** uma compra de PETR4 não tem quantidade
- **THEN** a linha não mostra preço médio nem ganho, e o "i" diz que falta a quantidade de PETR4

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

### Requirement: Lista de vendas
O card "Vendas" SHALL listar as vendas, da mais nova para a mais antiga, com a data, o valor vendido, o valor pago e o lucro ou o prejuízo, e SHALL mostrar o total. Venda sem cálculo SHALL mostrar "Sem cálculo" e MUST NOT entrar no total. Sem nenhuma venda, o card MUST NOT aparecer.

#### Scenario: Venda com prejuízo
- **WHEN** a pessoa vendeu por R$ 962,00 cotas que custaram R$ 984,67
- **THEN** a linha mostra "Prejuízo de R$ 22,67"

#### Scenario: Venda sem quantidade
- **WHEN** uma venda não tem quantidade
- **THEN** a linha mostra "Sem cálculo"
