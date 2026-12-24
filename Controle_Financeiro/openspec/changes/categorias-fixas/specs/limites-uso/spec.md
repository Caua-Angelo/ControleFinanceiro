## ADDED Requirements

### Requirement: Quantidade máxima de itens por conta
Cada conta SHALL ter no máximo 10.000 transações, 500 compras parceladas e 30 cartões. Ao tentar criar além disso, a API SHALL responder 409 com uma mensagem que diz qual limite foi atingido. Consultar, editar e excluir MUST continuar funcionando.

#### Scenario: Limite de cartões
- **WHEN** uma conta com 30 cartões tenta criar outro
- **THEN** a API responde 409 com uma mensagem que diz o limite, e nada é gravado

#### Scenario: Espaço liberado
- **WHEN** a conta no limite exclui um item e cria outro do mesmo tipo
- **THEN** o novo item é criado

### Requirement: Aviso de limite na tela
Quando a API recusar uma ação por velocidade ou quantidade, a tela SHALL mostrar a mensagem da API no lugar do erro genérico e MUST NOT encerrar a sessão.

#### Scenario: Criar cartão acima do limite
- **WHEN** a pessoa tenta criar um cartão e a API responde 409 ou 429
- **THEN** a tela mostra a mensagem recebida e a pessoa continua logada

## REMOVED Requirements

### Requirement: Quantidade máxima por conta
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Quantidade máxima de itens por conta".

### Requirement: Aviso na tela
**Reason**: cita criar, alterar ou excluir categoria, o que deixa de existir.
**Migration**: substituída por "Aviso de limite na tela".
