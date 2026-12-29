## MODIFIED Requirements

### Requirement: Campos da simulação
A pessoa SHALL poder definir quanto já tem investido, quanto investe por mês, o tempo de 1 a 40 anos, a variação anual dos ativos, inclusive negativa, os dividendos por ano, de 0% a 100%, e se reinveste os dividendos. Os dois gráficos SHALL usar os mesmos campos. O valor já investido SHALL começar com a soma dos Investimentos até hoje, sem "Reserva de emergência", menos o custo das vendas calculadas e menos o valor das vendas sem cálculo.

#### Scenario: Sem reinvestir
- **WHEN** a pessoa desmarca "Reinvestir dividendos" e a variação é 0%
- **THEN** a carteira cresce só com os aportes

#### Scenario: Ativos perdendo valor
- **WHEN** a pessoa põe -10 na variação anual
- **THEN** o patrimônio e os proventos simulados ficam menores do que com 0%

#### Scenario: Venda com lucro
- **WHEN** a pessoa investiu R$ 1.000,00 e vendeu por R$ 300,00 ações com custo calculado de R$ 200,00
- **THEN** "Já tenho investido" começa com R$ 800,00

### Requirement: No que você investe
A aba SHALL mostrar uma rosca com o total investido nos meses fechados do período, a % de cada categoria de investimento e os 3 ativos com mais dinheiro aplicado, com o valor. Os ativos são agrupados pela descrição sem diferenciar maiúsculas e acentos. O custo de uma venda calculada SHALL sair do ativo de mesma descrição e da categoria em que ele foi comprado. Ativo que ficar com zero ou menos MUST NOT aparecer.

#### Scenario: Mesmo ativo em dois meses
- **WHEN** há R$ 300,00 em "MXRF11" em outubro e R$ 200,00 em "mxrf11" em novembro
- **THEN** aparece um ativo só, com R$ 500

#### Scenario: Ativo vendido
- **WHEN** há R$ 500,00 em "PETR4" e a venda de todas as "PETR4", com custo calculado de R$ 500,00
- **THEN** "PETR4" não aparece entre os ativos
