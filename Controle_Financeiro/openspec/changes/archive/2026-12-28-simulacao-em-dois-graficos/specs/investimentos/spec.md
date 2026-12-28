## REMOVED Requirements

### Requirement: Projeção de dividendos
**Reason**: Saem a comparação de dois aportes e a ficha com quatro valores.
**Migration**: Vale o requisito "Patrimônio e proventos simulados".

### Requirement: Mudanças na simulação
**Reason**: Sai o botão "Voltar aos valores iniciais"; apagar o campo faz isso.
**Migration**: Vale o requisito "Escolhas da simulação".

## MODIFIED Requirements

### Requirement: Campos da simulação
A pessoa SHALL poder definir quanto já tem investido, quanto investe por mês, o tempo de 1 a 40 anos, a variação anual dos ativos, inclusive negativa, e se reinveste os dividendos. Os dois gráficos SHALL usar os mesmos campos. O valor já investido SHALL começar com a soma dos Investimentos até hoje, sem "Reserva de emergência", menos as Receitas da categoria "Vendas".

#### Scenario: Sem reinvestir
- **WHEN** a pessoa desmarca "Reinvestir dividendos" e a variação é 0%
- **THEN** a carteira cresce só com os aportes

#### Scenario: Ativos perdendo valor
- **WHEN** a pessoa põe -10 na variação anual
- **THEN** o patrimônio e os proventos simulados ficam menores do que com 0%

## ADDED Requirements

### Requirement: Patrimônio e proventos simulados
"Simulação" SHALL ter um gráfico do patrimônio e um dos proventos por mês. SHALL aparecer um por vez, à escolha da pessoa, começando pelo patrimônio. O aporte SHALL entrar no fim de cada mês. A tela SHALL dizer que é uma estimativa e qual taxa de proventos usou.

#### Scenario: Cinco anos reinvestindo
- **WHEN** a carteira começa em R$ 16.806, com R$ 2.500 por mês, 12% de proventos, 0% de variação e reinvestimento
- **THEN** em 5 anos o patrimônio é de R$ 230.471 e os proventos são de R$ 2.305 por mês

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
A taxa SHALL ser a soma dos proventos dos últimos 12 meses dividida pela média do que estava investido nesses meses. Sem proventos ou sem investimentos no período, ou com um resultado acima de 30%, SHALL valer 12% ao ano, e a tela SHALL dizer que é um exemplo.

#### Scenario: Conta com histórico
- **WHEN** a conta teve R$ 1.000 investidos nos últimos 12 meses e recebeu R$ 90 em proventos
- **THEN** a simulação usa 9% ao ano e diz que é o que os investimentos pagaram

#### Scenario: Conta sem proventos
- **WHEN** a conta não recebeu proventos
- **THEN** a simulação usa 12% ao ano e diz que é um exemplo

### Requirement: Desenho da simulação
O patrimônio SHALL ser uma área com uma linha que se arrasta e uma ficha da data e do valor, que começa no fim do tempo. Os proventos SHALL ser colunas, no máximo cinco, em intervalos iguais, cada uma com o tempo e o valor por mês, e a última SHALL ser a do fim do tempo.

#### Scenario: Cinco anos
- **WHEN** o tempo é de 5 anos e a pessoa escolhe "Proventos"
- **THEN** aparecem cinco colunas, de 1 a 5 anos, com a última em destaque

#### Scenario: Sete anos
- **WHEN** o tempo é de 7 anos
- **THEN** as colunas são de 1, 3, 5 e 7 anos
