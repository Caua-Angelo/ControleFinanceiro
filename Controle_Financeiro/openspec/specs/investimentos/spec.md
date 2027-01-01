# investimentos Specification

## Purpose

Aba do Resumo que reúne os proventos recebidos e a receber, a projeção de dividendos e onde o dinheiro foi investido.

## Requirements

### Requirement: Aba Investimentos
A aba "Investimentos" SHALL reunir, nesta ordem, "Sua carteira", o painel com os proventos e a projeção de dividendos, "Vendas" e "No que você investe". O painel SHALL ter os botões "Proventos" e "Simulação" e abrir em "Proventos", com o título do tamanho dos outros cards e, num "i", a explicação do que são proventos. Sem nenhum provento na conta, o painel SHALL mostrar a projeção, sem os botões. A aba MUST funcionar também em conta sem mês fechado.

#### Scenario: Conta com proventos
- **WHEN** a pessoa abre a aba "Investimentos" e tem Receitas na categoria "Rendimentos"
- **THEN** aparecem os proventos, e "Simulação" troca só o painel

#### Scenario: Conta sem proventos
- **WHEN** a conta não tem Receita na categoria "Rendimentos"
- **THEN** o painel mostra a projeção, sem os botões

#### Scenario: Faltou carregar um dado
- **WHEN** uma das consultas falhou
- **THEN** a aba avisa que não foi possível carregar tudo e não mostra totais

### Requirement: Proventos recebidos e a receber por mês
Proventos são as Receitas da categoria "Rendimentos". O gráfico SHALL ter um ponto por mês, de "De" até "Até", escolhidos livremente no passado ou no futuro. Os atalhos 3m, 6m, 12m e 24m SHALL mostrar tantos meses para trás e para a frente quanto o número deles, com 6m como padrão, e "Tudo", do primeiro ao último mês com provento ou investimento, incluindo o mês atual. A área SHALL ser cheia até o mês atual e tracejada depois dele. O provento com data até hoje SHALL contar como recebido, e o de data futura, como a receber. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Período de 6 meses
- **WHEN** hoje é 27 de dezembro de 2026 e o período é de 6 meses
- **THEN** o gráfico vai de junho de 2026 a junho de 2027

#### Scenario: Só o passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026
- **THEN** o gráfico mostra esses 15 meses, todos com a área cheia, e a linha começa em março de 2026

#### Scenario: Só o futuro
- **WHEN** hoje é dezembro de 2026 e a pessoa escolhe de fevereiro a agosto de 2027
- **THEN** o gráfico mostra esses 7 meses, todos tracejados, e a linha começa em fevereiro

### Requirement: Ficha do mês
Uma ficha junto da linha SHALL mostrar o mês, a distância até ele, o recebido e o a receber.

#### Scenario: Mês com os dois
- **WHEN** hoje é dia 15, um provento de R$ 10,00 caiu no dia 5 e outro de R$ 20,00 cai no dia 25
- **THEN** a ficha do mês mostra R$ 10 recebido e R$ 20 a receber

#### Scenario: Daqui a dois meses
- **WHEN** hoje é dezembro e a pessoa leva a linha até fevereiro
- **THEN** a ficha diz "Daqui a 2 meses" com o valor a receber de fevereiro

### Requirement: Totais dos proventos
O título do painel SHALL dizer até quando vão os proventos previstos. O texto logo abaixo SHALL mostrar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, e quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o título SHALL dizer o período, e o texto, o total recebido nele. Os valores SHALL ter centavos. O título MUST fazer sentido sozinho.

#### Scenario: Título completo
- **WHEN** faltam R$ 381,61 para receber, e o último pagamento é de agosto de 2028
- **THEN** o título diz "Seus proventos até agosto de 2028", e o texto começa com "Faltam R$ 381,61 para receber."

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o título diz "até agosto de 2028"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o texto mostra quanto foi recebido nos meses do gráfico

#### Scenario: Período no passado
- **WHEN** a pessoa escolhe de janeiro de 2025 a março de 2026 e há proventos a receber em 2027
- **THEN** o texto mostra quanto foi recebido de janeiro de 2025 a março de 2026

### Requirement: Pagamentos de cada mês
O painel SHALL listar os 3 próximos pagamentos, com dia, ativo e valor com centavos. Levar a linha até um mês, com o mouse, o toque ou o teclado, SHALL mostrar os pagamentos desse mês no lugar.

#### Scenario: Apontar um mês
- **WHEN** a pessoa leva a linha até fevereiro com o mouse
- **THEN** a lista mostra os pagamentos de fevereiro, e volta aos próximos quando o mouse sai do gráfico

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

### Requirement: Investimentos com os valores escondidos
Com o olhinho fechado, a aba MUST NOT mostrar os valores da conta nem os resultados da projeção, e a curva dos proventos SHALL ficar reta. Os números que a pessoa escolheu para simular continuam visíveis, menos o valor já investido. A taxa de dividendos que veio da conta também SHALL ficar escondida.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** os totais, os pagamentos e a ficha viram "R$ ••••", e a curva dos proventos não revela proporções

### Requirement: Investimentos do período
"No que você investe" SHALL somar os investimentos com data até hoje nos meses do período escolhido, inclusive o mês atual, e SHALL dizer o primeiro e o último mês somados.

#### Scenario: Compra deste mês
- **WHEN** hoje é 27 de dezembro de 2026, o período é de 6 meses e há uma compra de R$ 500,00 no dia 10 de dezembro
- **THEN** a compra entra na soma, que diz "de jun/26 a dez/26"

#### Scenario: Período só no futuro
- **WHEN** o período escolhido começa depois do mês atual
- **THEN** o card diz que não há investimento no período

### Requirement: Patrimônio e proventos simulados
"Simulação" SHALL ter um gráfico do patrimônio e um dos proventos de cada ano. SHALL aparecer um por vez, à escolha da pessoa, começando pelo patrimônio. O aporte SHALL entrar no fim de cada mês. A tela SHALL dizer que é uma estimativa e quais taxas de variação e de dividendos usou.

#### Scenario: Cinco anos reinvestindo
- **WHEN** a carteira começa em R$ 16.806, com R$ 2.500 por mês, 12% de proventos, 0% de variação e reinvestimento
- **THEN** em 5 anos o patrimônio é de R$ 230.471 e os proventos do 5º ano somam R$ 24.157, uma média de R$ 2.013 por mês

#### Scenario: Trocar de gráfico
- **WHEN** a pessoa clica em "Proventos" dentro da Simulação
- **THEN** o gráfico dos proventos entra no lugar do gráfico do patrimônio, com os mesmos campos

### Requirement: Escolhas da simulação
Os gráficos SHALL acompanhar cada mudança válida. Um valor inválido SHALL ser avisado no campo e MUST NOT mudar os gráficos. As escolhas SHALL ficar no navegador, separadas por conta.

#### Scenario: Tempo fora do limite
- **WHEN** a pessoa digita 80 no tempo
- **THEN** o campo avisa que vai de 1 a 40, e os gráficos continuam com o tempo anterior

#### Scenario: Voltar à tela
- **WHEN** a pessoa muda o tempo para 10 anos, sai e abre a aba de novo no mesmo navegador
- **THEN** a simulação continua em 10 anos

#### Scenario: Apagar um campo
- **WHEN** a pessoa apaga "Já tenho investido" e sai do campo
- **THEN** ele volta à soma dos investimentos da conta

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

### Requirement: Desenho da simulação
O patrimônio SHALL ser uma área com uma linha que se arrasta e uma ficha da data e do valor, que começa no fim do tempo. A curva e a linha SHALL ir de uma borda à outra do gráfico, de hoje ao fim do tempo. Os proventos SHALL ser colunas, no máximo cinco, em intervalos iguais, e a última SHALL ser a do fim do tempo.

#### Scenario: Cinco anos
- **WHEN** o tempo é de 5 anos e a pessoa escolhe "Proventos"
- **THEN** aparecem cinco colunas, do 1º ao 5º ano, com a última em destaque

#### Scenario: Sete anos
- **WHEN** o tempo é de 7 anos
- **THEN** as colunas são do 1º, do 3º, do 5º e do 7º ano

#### Scenario: Mouse na borda
- **WHEN** a pessoa leva o mouse até a borda direita do gráfico do patrimônio
- **THEN** a linha vai até a borda, no último mês, sem trecho tracejado depois dela

### Requirement: Valores dos proventos simulados
Cada coluna SHALL mostrar o ano, a média por mês e o total no ano, com o nome de cada valor. O total SHALL ser a soma dos 12 meses do ano, cada um calculado sobre o que estava investido no começo dele, e a média, o total dividido por 12. Os valores SHALL ter centavos. No celular, os valores SHALL ficar numa tabela abaixo das colunas.

#### Scenario: Dois valores em cada coluna
- **WHEN** a carteira é de R$ 1.000, com R$ 100 por mês, 12% de proventos, 0% de variação e sem reinvestir
- **THEN** a coluna do 2º ano mostra "R$ 27,50 média por mês" e "R$ 330,00 total no ano"

#### Scenario: Proventos no celular
- **WHEN** a pessoa abre os proventos da simulação no celular
- **THEN** a tabela abaixo das colunas mostra o ano, a média por mês e o total no ano de cada coluna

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

### Requirement: Centavos na ficha dos proventos
A ficha do gráfico dos proventos recebidos e a receber SHALL mostrar os dois valores do mês com centavos, sem arredondar.

#### Scenario: Provento quebrado
- **WHEN** o mês tem R$ 2,10 a receber
- **THEN** a ficha mostra "R$ 0,00" recebido e "R$ 2,10" a receber
