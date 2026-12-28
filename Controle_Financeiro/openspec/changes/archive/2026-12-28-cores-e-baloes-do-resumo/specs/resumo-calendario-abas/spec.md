## MODIFIED Requirements

### Requirement: Faixa de totais
O card "Resumo de <mês>" da Visão geral SHALL mostrar Receitas, Despesas e Investimentos, com os mesmos valores do Resumo, e a quantidade de lançamentos do mês. O que sobrou MUST NOT aparecer entre os totais, porque já está na barra da receita. Os três totais SHALL ficar juntos à esquerda, em letra menor, logo abaixo da quantidade de lançamentos e em cima da barra da receita, e no celular, dois por linha.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** o card "Resumo de dezembro" mostra os três valores, sem "Sobrou" nem "Faltou"

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a parte gasta da barra da receita mostra 47%

### Requirement: Barra da receita
O card de totais SHALL mostrar uma barra que divide a receita do Período entre gasto, investido e o que sobrou, cada parte do tamanho dela e com a % da receita. Cada parte SHALL mostrar um balão com o nome e o valor em reais ao passar o mouse, ao tocar e ao receber o foco do teclado, um de cada vez. O balão SHALL fechar com Esc, ao tirar o mouse, ao sair com o foco e ao tocar fora, e MUST NOT passar das pontas da barra. O leitor de tela SHALL receber a % e o valor de cada parte. A barra MUST NOT aparecer sem receita nem com filtro de tipo.

#### Scenario: Para onde foi a receita
- **WHEN** o mês tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** a barra mostra 47% gasto, 8% investido e 45% sobrou

#### Scenario: Saídas maiores que a receita
- **WHEN** o mês tem R$ 1.000,00 de receita, R$ 1.200,00 de despesas e R$ 100,00 de investimentos
- **THEN** a barra é dividida só entre gasto (120%) e investido (10%)
- **AND** o card avisa que as saídas passaram R$ 300,00 do que entrou

#### Scenario: Sem receita
- **WHEN** o mês não tem receita
- **THEN** a barra e as porcentagens não aparecem

#### Scenario: Filtro de tipo
- **WHEN** o filtro de tipo está em "Receitas"
- **THEN** a barra não aparece

#### Scenario: Balão com o mouse
- **WHEN** sobraram R$ 2.800,00 e a pessoa passa o mouse na parte "sobrou"
- **THEN** um balão mostra "Sobrou R$ 2.800,00"
- **AND** ele some quando o mouse sai da barra

#### Scenario: Balão no celular
- **WHEN** a pessoa toca na parte "gasto" e depois na "investido"
- **THEN** aparece o balão do gasto e, no segundo toque, só o do investido
- **AND** ele some quando a pessoa toca fora da barra

#### Scenario: Balão pelo teclado
- **WHEN** a pessoa chega com o Tab a uma parte da barra
- **THEN** o balão dessa parte aparece, e Esc o fecha
