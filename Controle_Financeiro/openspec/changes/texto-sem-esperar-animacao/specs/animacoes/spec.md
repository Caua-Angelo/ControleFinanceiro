## MODIFIED Requirements

### Requirement: Cards que entram
Os cards das telas SHALL subir, uma vez, quando entram na tela. Os que já estão na tela quando ela abre MUST estar visíveis desde o começo do movimento. Os que estão mais abaixo SHALL aparecer aos poucos enquanto sobem. Depois da entrada, listas e dicas abertas MUST continuar por cima dos cards vizinhos.

#### Scenario: Card na tela ao abrir
- **WHEN** a pessoa abre a Visão geral
- **THEN** os cards que cabem na tela sobem já com o texto visível

#### Scenario: Card abaixo da tela
- **WHEN** a pessoa rola até um card que ainda não tinha aparecido
- **THEN** o card sobe e aparece nesse momento
