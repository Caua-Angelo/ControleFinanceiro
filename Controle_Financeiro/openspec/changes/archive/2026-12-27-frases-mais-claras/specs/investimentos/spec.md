## MODIFIED Requirements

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
