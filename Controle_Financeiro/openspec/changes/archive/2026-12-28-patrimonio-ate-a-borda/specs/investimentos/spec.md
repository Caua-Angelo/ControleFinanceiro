## MODIFIED Requirements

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
