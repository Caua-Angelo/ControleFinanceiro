## MODIFIED Requirements

### Requirement: Criar e alterar metas
A pessoa SHALL poder criar, alterar e excluir metas com nome de até 60 letras, valor maior que zero e, se quiser, um mês limite e quanto já tinha guardado antes. O mês limite de uma meta nova MUST NOT estar no passado, e o valor já guardado MUST NOT ser negativo. Cada conta MUST ver e alterar só as próprias metas.

#### Scenario: Meta nova
- **WHEN** a pessoa cria a meta "Viagem" de R$ 2.000,00 até junho de 2027
- **THEN** ela aparece no card com R$ 0,00 guardados

#### Scenario: Já havia dinheiro guardado
- **WHEN** a pessoa cria uma meta informando R$ 300,00 já guardados
- **THEN** ela aparece com R$ 300,00 e a sobra dos meses soma a partir daí

#### Scenario: Excluir
- **WHEN** a pessoa exclui uma meta e confirma
- **THEN** a meta some, a sobra que estava nela passa para as outras metas, e as transações e o saldo continuam iguais

#### Scenario: Meta de outra conta
- **WHEN** alguém tenta alterar pela API uma meta de outra conta
- **THEN** a API responde 404 e nada muda

### Requirement: Acompanhar o progresso
Cada meta SHALL mostrar o total guardado, o valor da meta, o percentual e quanto falta. Com mês limite, SHALL mostrar também quanto guardar por mês até lá. As metas abertas SHALL aparecer na ordem em que enchem, com o número dela, e as concluídas SHALL ficar no fim da lista. Os valores seguem o olhinho.

#### Scenario: Quanto guardar por mês
- **WHEN** em dezembro de 2026 faltam R$ 1.400,00 para uma meta até junho de 2027
- **THEN** o card mostra "Guarde R$ 200,00 por mês até jun/27"

#### Scenario: Meta concluída
- **WHEN** o total guardado chega ao valor da meta
- **THEN** a meta aparece como "Concluída" e não pede valor por mês

#### Scenario: Prazo vencido
- **WHEN** o mês limite passou e ainda falta dinheiro
- **THEN** o card mostra que o prazo terminou e quanto falta, sem valor por mês

## ADDED Requirements

### Requirement: Avançar com a sobra do mês
O total guardado SHALL ser o valor já guardado antes mais a sobra dos meses fechados, desde o mês em que a meta foi criada. A sobra MUST ser igual ao "Saldo final" do mês. Ela SHALL encher as metas em ordem: o que passa do valor de uma vai para a próxima. O que sobrar com todas cheias SHALL ficar de reserva para meses negativos. O app MUST NOT pedir que a pessoa informe cada valor economizado, nem criar transação.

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
- **THEN** ela mostra "+ R$ 150,00 previstos em dezembro", e o total guardado não muda

### Requirement: Ordem das metas
A pessoa SHALL poder escolher a posição de cada meta na ordem. Uma meta nova SHALL entrar no fim, se nada for escolhido.

#### Scenario: Passar para a frente
- **WHEN** a pessoa muda a 2ª meta para "1º"
- **THEN** ela passa a receber a sobra antes da outra, e a conta é refeita

## REMOVED Requirements

### Requirement: Guardar e retirar
**Reason**: O progresso passa a ser calculado pela sobra dos meses.
**Migration**: O total que cada meta tinha vira o "Já guardado antes", que pode ser corrigido em "Editar".
