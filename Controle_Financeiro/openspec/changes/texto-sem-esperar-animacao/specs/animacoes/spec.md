## MODIFIED Requirements

### Requirement: Cards que entram
Os cards das telas SHALL subir, uma vez, quando entram na tela. Os que já estão na tela quando ela abre MUST estar visíveis desde o começo do movimento, se os dados deles já chegaram. Os que esperam os dados e os que estão mais abaixo SHALL aparecer aos poucos enquanto sobem. Depois da entrada, listas e dicas abertas MUST continuar por cima dos cards vizinhos.

#### Scenario: Card na tela ao abrir
- **GIVEN** os dados da última visita estão guardados neste navegador
- **WHEN** a pessoa abre a Visão geral
- **THEN** os cards que cabem na tela sobem já com o texto visível

#### Scenario: Primeira visita
- **GIVEN** não há dados guardados neste navegador
- **WHEN** a pessoa abre a Visão geral
- **THEN** os cards sobem e aparecem aos poucos

#### Scenario: Card abaixo da tela
- **WHEN** a pessoa rola até um card que ainda não tinha aparecido
- **THEN** o card sobe e aparece nesse momento
