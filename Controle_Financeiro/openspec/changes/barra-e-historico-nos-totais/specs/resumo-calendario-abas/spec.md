## MODIFIED Requirements

### Requirement: Faixa de totais
A aba "Visão geral" SHALL mostrar, num card com o nome do mês escolhido, Receitas, Despesas, Investimentos e Saldo final, com os mesmos valores do Resumo, e a quantidade de lançamentos do mês. Receitas SHALL aparecer em azul-escuro e o Saldo final em verde, ou em vermelho quando for negativo. No computador os quatro totais SHALL ficar lado a lado e no celular, um embaixo do outro.

#### Scenario: Totais do mês
- **WHEN** dezembro tem R$ 6.200,00 de receita, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** o card "Resumo de dezembro" mostra os três valores e o saldo de R$ 2.800,00

#### Scenario: Percentual da receita
- **WHEN** o mês tem R$ 6.200,00 de receita e R$ 2.900,00 de despesas
- **THEN** a parte gasta da barra da receita mostra 47%

## ADDED Requirements

### Requirement: Barra da receita
O card de totais SHALL mostrar uma barra que divide a receita do Período entre gasto, investido e o que sobrou, cada parte do tamanho dela e com a % da receita. A barra MUST NOT aparecer sem receita nem com filtro de tipo.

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

### Requirement: Histórico dos totais
Cada total do card SHALL mostrar um gráfico pequeno dos 6 meses que terminam no mês escolhido e a diferença em reais para o mês anterior. O valor do mês escolhido no gráfico MUST ser igual ao total mostrado, também com filtro de tipo. Em "Todos os meses" o histórico e a diferença MUST NOT aparecer.

#### Scenario: Diferença para o mês anterior
- **WHEN** as despesas foram R$ 2.900,00 em novembro e R$ 2.677,80 em dezembro
- **THEN** Despesas mostra "R$ 222,20 a menos que nov"

#### Scenario: Mesmo valor
- **WHEN** as receitas de novembro e dezembro são iguais
- **THEN** Receitas mostra "Igual a nov"

#### Scenario: Mês anterior vazio
- **WHEN** o mês anterior não tem nenhum valor
- **THEN** os totais mostram "Nada lançado em nov" no lugar da diferença

#### Scenario: Troca de mês
- **WHEN** a pessoa escolhe outro mês no Período
- **THEN** o histórico passa a terminar nele

#### Scenario: Todos os meses
- **WHEN** o Período está em "Todos os meses"
- **THEN** o card mostra os totais e a barra, sem histórico e sem diferença
