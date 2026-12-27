## ADDED Requirements

### Requirement: Dispensar os primeiros passos
O card dos primeiros passos SHALL ter o botão "Dispensar". Depois do clique, o card MUST NOT aparecer de novo para aquela conta naquele navegador, mesmo que ela continue sem lançamentos ou que a pessoa saia e entre de novo. Sem o clique, o card SHALL continuar aparecendo até o primeiro lançamento.

#### Scenario: Dispensar
- **WHEN** a pessoa clica em "Dispensar" numa conta sem lançamentos
- **THEN** o card some, e no lugar aparece "Não há lançamentos para os filtros selecionados."

#### Scenario: Voltar em outro dia
- **WHEN** a pessoa dispensou o card, saiu e entrou de novo em outro dia, ainda sem lançamentos
- **THEN** o card não aparece

#### Scenario: Outra conta no mesmo navegador
- **WHEN** outra conta sem lançamentos entra no navegador em que o card foi dispensado
- **THEN** o card aparece para ela
