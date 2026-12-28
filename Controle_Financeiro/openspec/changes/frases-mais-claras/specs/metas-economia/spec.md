## MODIFIED Requirements

### Requirement: Avançar com a sobra do mês
O total guardado SHALL ser o valor já guardado antes mais a sobra dos meses fechados, desde o mês em que a meta foi criada. A sobra MUST ser igual ao "Sobrou" do mês, ou ao "Faltou", com sinal negativo. Ela SHALL encher as metas em ordem: o que passa do valor de uma vai para a próxima. O que sobrar com todas cheias SHALL ficar de reserva para meses negativos. O app MUST NOT pedir que a pessoa informe cada valor economizado, nem criar transação.

#### Scenario: Completar uma e passar para a próxima
- **WHEN** faltam R$ 150,00 para a 1ª meta e o mês fecha com sobra de R$ 480,00
- **THEN** a 1ª fica concluída e a 2ª recebe R$ 330,00

#### Scenario: Mês no vermelho
- **WHEN** um mês fecha com R$ 100,00 negativos e não há reserva
- **THEN** R$ 100,00 saem das metas, começando pela última da ordem, sem nenhuma ficar abaixo de zero

#### Scenario: Meses antes da meta
- **WHEN** a pessoa cria uma meta em dezembro
- **THEN** a sobra de novembro não entra nela

#### Scenario: Correção de um mês passado
- **WHEN** a pessoa lança uma despesa esquecida num mês já fechado
- **THEN** o total das metas é recalculado

### Requirement: Previsão do mês atual
O mês atual MUST NOT entrar no total guardado antes de fechar. O card SHALL mostrar a sobra do último mês fechado que contou, a sobra do mês atual até agora e quanto cada meta deve ganhar ou perder com ela.

#### Scenario: Previsão positiva
- **WHEN** dezembro ainda não acabou e a 1ª meta receberia R$ 150,00
- **THEN** ela mostra "+ R$ 150,00 se dezembro terminar assim", e o total guardado não muda
