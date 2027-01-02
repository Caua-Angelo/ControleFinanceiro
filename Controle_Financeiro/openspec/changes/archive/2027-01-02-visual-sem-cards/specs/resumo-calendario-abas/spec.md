## MODIFIED Requirements

### Requirement: Faixa de totais
A Visão geral SHALL começar com a conta do mês: Receitas, menos Despesas, menos Investimentos e o Saldo, com os mesmos valores do Resumo. O Saldo SHALL ser o maior número. A partir de 768px, os quatro SHALL ficar numa linha; abaixo disso, um embaixo do outro, com uma linha antes do Saldo. Com filtro de tipo, o Saldo SHALL aparecer como "–" e os outros valores sem sinal, porque a conta ficaria incompleta. Saldo negativo SHALL aparecer em vermelho.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** aparecem R$ 6.200,00, − R$ 2.900,00, − R$ 500,00 e o Saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a legenda da barra da receita mostra 47% gasto

#### Scenario: Só as receitas
- **WHEN** a pessoa filtra por Receitas
- **THEN** o Saldo mostra "–", e nenhum valor tem sinal de menos

#### Scenario: Mais vendas do que compras
- **WHEN** as vendas de ativos do mês passam das compras em R$ 300,00
- **THEN** Investimentos mostra "+ R$ 300,00 resgatado"

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** os quatro valores aparecem como "R$ ••••"
