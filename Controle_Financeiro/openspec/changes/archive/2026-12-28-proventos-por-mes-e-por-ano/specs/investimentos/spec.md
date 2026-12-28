## MODIFIED Requirements

### Requirement: Patrimônio e proventos simulados
"Simulação" SHALL ter um gráfico do patrimônio e um dos proventos de cada ano. SHALL aparecer um por vez, à escolha da pessoa, começando pelo patrimônio. O aporte SHALL entrar no fim de cada mês. A tela SHALL dizer que é uma estimativa e qual taxa de proventos usou.

#### Scenario: Cinco anos reinvestindo
- **WHEN** a carteira começa em R$ 16.806, com R$ 2.500 por mês, 12% de proventos, 0% de variação e reinvestimento
- **THEN** em 5 anos o patrimônio é de R$ 230.471 e os proventos do 5º ano somam R$ 24.157, uma média de R$ 2.013 por mês

#### Scenario: Trocar de gráfico
- **WHEN** a pessoa clica em "Proventos" dentro da Simulação
- **THEN** o gráfico dos proventos entra no lugar do gráfico do patrimônio, com os mesmos campos

### Requirement: Desenho da simulação
O patrimônio SHALL ser uma área com uma linha que se arrasta e uma ficha da data e do valor, que começa no fim do tempo. Os proventos SHALL ser colunas, no máximo cinco, em intervalos iguais, e a última SHALL ser a do fim do tempo.

#### Scenario: Cinco anos
- **WHEN** o tempo é de 5 anos e a pessoa escolhe "Proventos"
- **THEN** aparecem cinco colunas, do 1º ao 5º ano, com a última em destaque

#### Scenario: Sete anos
- **WHEN** o tempo é de 7 anos
- **THEN** as colunas são do 1º, do 3º, do 5º e do 7º ano

## ADDED Requirements

### Requirement: Valores dos proventos simulados
Cada coluna SHALL mostrar o ano, a média por mês e o total no ano, com o nome de cada valor. O total SHALL ser a soma dos 12 meses do ano, cada um calculado sobre o que estava investido no começo dele, e a média, o total dividido por 12. No celular, os valores SHALL ficar numa tabela abaixo das colunas.

#### Scenario: Dois valores em cada coluna
- **WHEN** a carteira é de R$ 1.000, com R$ 100 por mês, 12% de proventos, 0% de variação e sem reinvestir
- **THEN** a coluna do 2º ano mostra "R$ 28 média por mês" e "R$ 330 total no ano"

#### Scenario: Proventos no celular
- **WHEN** a pessoa abre os proventos da simulação no celular
- **THEN** a tabela abaixo das colunas mostra o ano, a média por mês e o total no ano de cada coluna
