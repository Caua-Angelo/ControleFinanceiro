# investimentos Specification

## Purpose

Aba do Resumo que reúne os proventos recebidos e a receber, a projeção de dividendos e onde o dinheiro foi investido.

## Requirements

### Requirement: Aba Investimentos
A aba "Investimentos" SHALL reunir os proventos, a projeção de dividendos e "No que você investe". O painel do topo SHALL ter os botões "Proventos" e "Simulação" e abrir em "Proventos", com a explicação do que são proventos. Sem nenhum provento na conta, o painel SHALL mostrar a projeção, sem os botões. A aba MUST funcionar também em conta sem mês fechado.

#### Scenario: Conta com proventos
- **WHEN** a pessoa abre a aba "Investimentos" e tem Receitas na categoria "Rendimentos"
- **THEN** aparecem os proventos, e "Simulação" troca só o painel do topo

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
O título do painel SHALL dizer até quando vão os proventos previstos. O texto logo abaixo SHALL mostrar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, e quanto já foi recebido nos meses do gráfico, quando algum deles já começou. Quando não houver nada a receber ou o período terminar antes do mês atual, o título SHALL dizer o período, e o texto, o total recebido nele. O título MUST fazer sentido sozinho.

#### Scenario: Título completo
- **WHEN** faltam R$ 382 para receber, e o último pagamento é de agosto de 2028
- **THEN** o título diz "Seus proventos até agosto de 2028", e o texto começa com "Faltam R$ 382 para receber."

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

### Requirement: Projeção de dividendos
"Simulação" SHALL mostrar quanto a carteira pagaria por mês em dividendos em cada mês do tempo escolhido, com uma linha que se arrasta e uma ficha com a data, os dividendos do mês nos dois aportes e o total da carteira. O aporte SHALL entrar no fim de cada mês. A tela SHALL dizer que é uma estimativa e quais taxas usou.

#### Scenario: Cinco anos reinvestindo
- **WHEN** a carteira começa em R$ 16.806, com R$ 2.500 por mês, 12% de dividendos, 0% de variação e reinvestimento
- **THEN** em 5 anos a carteira tem R$ 230.471 e paga R$ 2.305 por mês

#### Scenario: Trocar o aporte
- **WHEN** a pessoa clica em "Investir R$ 3.500"
- **THEN** a curva principal passa a ser a desse valor, e a outra vira a de comparação

### Requirement: Campos da simulação
A pessoa SHALL poder definir quanto já tem investido, os dois aportes por mês, o tempo de 1 a 40 anos, os dividendos por ano, a variação anual dos ativos, inclusive negativa, e se reinveste os dividendos. O valor já investido SHALL começar com a soma dos Investimentos até hoje, sem "Reserva de emergência", menos as Receitas da categoria "Vendas".

#### Scenario: Sem reinvestir
- **WHEN** a pessoa desmarca "Usar o que receber para investir mais" e a variação é 0%
- **THEN** a carteira cresce só com os aportes

#### Scenario: Ativos perdendo valor
- **WHEN** a pessoa põe -10 na variação anual
- **THEN** a carteira e os dividendos projetados ficam menores do que com 0%

### Requirement: Mudanças na simulação
O gráfico SHALL acompanhar cada mudança válida. Um valor inválido SHALL ser avisado no campo e MUST NOT mudar o gráfico. As escolhas SHALL ficar no navegador, separadas por conta.

#### Scenario: Tempo fora do limite
- **WHEN** a pessoa digita 80 no tempo
- **THEN** o campo avisa que vai de 1 a 40, e o gráfico continua com o tempo anterior

#### Scenario: Voltar à tela
- **WHEN** a pessoa muda o tempo para 10 anos, sai e abre a aba de novo no mesmo navegador
- **THEN** a projeção continua em 10 anos

#### Scenario: Voltar ao padrão
- **WHEN** a pessoa clica em "Voltar aos valores iniciais"
- **THEN** todos os campos voltam aos valores iniciais

### Requirement: No que você investe
A aba SHALL mostrar uma rosca com o total investido nos meses fechados do período, a % de cada categoria de investimento e os 3 ativos com mais dinheiro aplicado, com o valor. Os ativos são agrupados pela descrição sem diferenciar maiúsculas e acentos.

#### Scenario: Mesmo ativo em dois meses
- **WHEN** há R$ 300,00 em "MXRF11" em outubro e R$ 200,00 em "mxrf11" em novembro
- **THEN** aparece um ativo só, com R$ 500

### Requirement: Investimentos com os valores escondidos
Com o olhinho fechado, a aba MUST NOT mostrar os valores da conta nem os resultados da projeção, e a curva dos proventos SHALL ficar reta. Os números que a pessoa escolheu para simular continuam visíveis, menos o valor já investido.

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
