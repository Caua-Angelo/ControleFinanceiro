## MODIFIED Requirements

### Requirement: Período da análise
A aba "Análise" SHALL usar os meses de "De" até "Até", escolhidos livremente até o mês atual, com os últimos 6 meses fechados como padrão. Os atalhos 3m, 6m, 12m, 24m e "Tudo" SHALL usar só meses fechados. Os meses antes do primeiro lançamento MUST NOT contar. Quando o mês atual fizer parte do período, a aba SHALL avisar que ele ainda não acabou. Os totais de cada mês MUST ser iguais aos da Visão geral.

#### Scenario: Mês atual fora da média
- **WHEN** hoje é 25 de dezembro de 2026 e a pessoa abre a aba
- **THEN** a análise vai de junho a novembro de 2026

#### Scenario: Período escolhido
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Maio de 2026"
- **THEN** as médias e os gráficos usam os 17 meses de janeiro de 2025 a maio de 2026

#### Scenario: Mês atual escolhido
- **WHEN** hoje é 25 de dezembro de 2026 e a pessoa escolhe Até "Dezembro de 2026"
- **THEN** dezembro entra na média e a tela avisa que dezembro ainda não acabou

#### Scenario: Conta nova
- **WHEN** o primeiro lançamento é de outubro de 2026, hoje é dezembro e o período é de 6 meses
- **THEN** a média é de 2 meses, outubro e novembro

#### Scenario: Sem mês fechado
- **WHEN** a conta não tem lançamento em nenhum mês fechado
- **THEN** a aba explica que a análise aparece depois do primeiro mês completo

#### Scenario: Período sem lançamento
- **WHEN** a conta tem meses fechados, mas o período escolhido termina antes do primeiro lançamento
- **THEN** a aba diz que não há lançamentos no período

## ADDED Requirements

### Requirement: Textos do período escolhido
Quando o período terminar no último mês fechado, os textos SHALL dizer "nos últimos N meses". Nos outros casos, SHALL dizer o primeiro e o último mês.

#### Scenario: Período antigo
- **WHEN** o período vai de janeiro a maio de 2026 e hoje é dezembro de 2026
- **THEN** o painel diz "de jan/26 a mai/26"

### Requirement: Nomes dos meses em período longo
Com mais meses do que cabem, as curvas SHALL mostrar só parte dos nomes de mês, com o ano, sem um cobrir o outro.

#### Scenario: Cinco anos no celular
- **WHEN** o período tem 60 meses numa tela de 390px
- **THEN** a curva mostra os 60 meses, e nenhum nome escrito cobre outro
