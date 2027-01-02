## ADDED Requirements

### Requirement: O que um lançamento aceita
A API SHALL exigir descrição de 3 a 100 caracteres na transação, valor maior que zero na transação e na compra parcelada, e categoria do mesmo tipo do lançamento. Só despesas SHALL poder usar um cartão, e a compra parcelada MUST ter um. A quantidade de um ativo SHALL ter no máximo 8 casas decimais.

#### Scenario: Receita no cartão
- **WHEN** alguém tenta gravar uma receita com um cartão
- **THEN** a API recusa e nada é gravado

#### Scenario: Descrição curta demais
- **WHEN** a descrição de uma transação tem 2 letras
- **THEN** a API recusa e diz o tamanho aceito
