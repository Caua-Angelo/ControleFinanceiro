## MODIFIED Requirements

### Requirement: Campos da simulação
A pessoa SHALL poder definir quanto já tem investido, quanto investe por mês, o tempo de 1 a 40 anos, a variação anual dos ativos, inclusive negativa, os dividendos por ano, de 0% a 100%, e se reinveste os dividendos. Os dois gráficos SHALL usar os mesmos campos. O valor já investido SHALL começar com a soma dos Investimentos até hoje, sem "Reserva de emergência", menos as Receitas da categoria "Vendas".

#### Scenario: Sem reinvestir
- **WHEN** a pessoa desmarca "Reinvestir dividendos" e a variação é 0%
- **THEN** a carteira cresce só com os aportes

#### Scenario: Ativos perdendo valor
- **WHEN** a pessoa põe -10 na variação anual
- **THEN** o patrimônio e os proventos simulados ficam menores do que com 0%

### Requirement: Taxa de proventos da simulação
O campo "Dividendos por ano" SHALL começar com a taxa da conta: a soma dos proventos dos últimos 12 meses dividida pela média do que estava investido nesses meses. Sem proventos ou sem investimentos no período, ou com um resultado acima de 30%, SHALL valer 12% ao ano, e a tela SHALL dizer que é um exemplo. A taxa que a pessoa digitar SHALL valer no lugar dessa, e apagar o campo SHALL trazer a inicial de volta.

#### Scenario: Conta com histórico
- **WHEN** a conta teve R$ 1.000 investidos nos últimos 12 meses e recebeu R$ 90 em proventos
- **THEN** a simulação usa 9% ao ano e diz que é o que os investimentos pagaram

#### Scenario: Conta sem proventos
- **WHEN** a conta não recebeu proventos
- **THEN** a simulação usa 12% ao ano e diz que é um exemplo

#### Scenario: Outra taxa
- **WHEN** a conta pagou 6,9% e a pessoa digita 8 em "Dividendos por ano"
- **THEN** os dois gráficos usam 8%, e a frase embaixo não diz mais que é o que os investimentos pagaram

### Requirement: Patrimônio e proventos simulados
"Simulação" SHALL ter um gráfico do patrimônio e um dos proventos de cada ano. SHALL aparecer um por vez, à escolha da pessoa, começando pelo patrimônio. O aporte SHALL entrar no fim de cada mês. A tela SHALL dizer que é uma estimativa e quais taxas de variação e de dividendos usou.

#### Scenario: Cinco anos reinvestindo
- **WHEN** a carteira começa em R$ 16.806, com R$ 2.500 por mês, 12% de proventos, 0% de variação e reinvestimento
- **THEN** em 5 anos o patrimônio é de R$ 230.471 e os proventos do 5º ano somam R$ 24.157, uma média de R$ 2.013 por mês

#### Scenario: Trocar de gráfico
- **WHEN** a pessoa clica em "Proventos" dentro da Simulação
- **THEN** o gráfico dos proventos entra no lugar do gráfico do patrimônio, com os mesmos campos

### Requirement: Investimentos com os valores escondidos
Com o olhinho fechado, a aba MUST NOT mostrar os valores da conta nem os resultados da projeção, e a curva dos proventos SHALL ficar reta. Os números que a pessoa escolheu para simular continuam visíveis, menos o valor já investido. A taxa de dividendos que veio da conta também SHALL ficar escondida.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** os totais, os pagamentos e a ficha viram "R$ ••••", e a curva dos proventos não revela proporções

## ADDED Requirements

### Requirement: Explicação das taxas da simulação
"Variação anual" e "Dividendos por ano" SHALL ter uma explicação, que aparece com o mouse em cima ou ao entrar no campo, fecha com Esc e está disponível para leitor de tela. A da variação SHALL dizer que ela é só a valorização e não inclui os dividendos.

#### Scenario: Mouse na variação anual
- **WHEN** a pessoa passa o mouse em "Variação anual"
- **THEN** aparece que o campo é só a valorização e que os dividendos têm um campo próprio

### Requirement: Patrimônio em cada coluna dos proventos simulados
Com o mouse em cima, o toque ou o foco do teclado, cada coluna dos proventos simulados SHALL mostrar só o patrimônio no fim daquele ano, o mesmo valor do gráfico do patrimônio.

#### Scenario: Mouse na coluna
- **WHEN** a pessoa passa o mouse na coluna do 5º ano, e o patrimônio em 5 anos é de R$ 230.471
- **THEN** aparece "Patrimônio total:" com o valor e os centavos, que some quando o mouse sai
