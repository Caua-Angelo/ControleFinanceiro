# limites-uso Specification

## Purpose

Impedir que uma única conta encha o banco de dados ou deixe a API lenta para as outras, com limites folgados para o uso normal.

## Requirements

### Requirement: Velocidade máxima por conta
A API SHALL aceitar no máximo 200 requisições por minuto de cada conta nas rotas com login, das quais no máximo 60 de gravação (`POST`, `PUT`, `PATCH` e `DELETE`). Acima disso, ela SHALL responder 429 com "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo." e o cabeçalho `Retry-After`, sem executar o pedido.

#### Scenario: Muitas gravações
- **WHEN** uma conta faz a 61ª gravação no mesmo minuto
- **THEN** a API responde 429 e nada é gravado

#### Scenario: Leitura depois do limite de gravações
- **WHEN** a conta atingiu o limite de gravações, mas não o de requisições
- **THEN** as consultas continuam respondendo

#### Scenario: Muitas requisições
- **WHEN** uma conta faz a 201ª requisição no mesmo minuto
- **THEN** a API responde 429

#### Scenario: Minuto seguinte
- **WHEN** a janela de um minuto termina
- **THEN** a conta volta a usar a API normalmente

### Requirement: Contagem separada por conta
O limite de velocidade SHALL ser contado pela conta do JWT, e não pelo IP. Uma conta no limite MUST NOT bloquear outra.

#### Scenario: Duas contas na mesma rede
- **WHEN** uma conta atinge o limite e outra conta usa a API do mesmo IP
- **THEN** a segunda é atendida normalmente

#### Scenario: Mesma conta em outra rede
- **WHEN** a conta no limite repete o pedido de outro IP no mesmo minuto
- **THEN** a API continua respondendo 429

### Requirement: Limites por IP preservados
Os limites por IP do login, do cadastro e da recuperação de senha SHALL continuar com os mesmos valores e a mesma mensagem.

#### Scenario: Login acima do limite
- **WHEN** o mesmo IP faz a 11ª tentativa de login em 15 minutos
- **THEN** a API responde 429 com "Muitas tentativas. Tente de novo em alguns minutos."

### Requirement: Limites ajustáveis pelo ambiente
Todos os limites de velocidade e de quantidade SHALL poder ser mudados por variável de ambiente. Sem variável, SHALL valer os valores desta especificação.

#### Scenario: Limite aumentado
- **WHEN** a API sobe com uma variável que aumenta o limite de cartões para 50
- **THEN** a conta pode criar até 50 cartões, sem mudança no código

### Requirement: Quantidade máxima de metas
Cada conta SHALL ter no máximo 20 metas, com o mesmo comportamento dos outros limites de quantidade.

#### Scenario: Limite de metas
- **WHEN** uma conta com 20 metas tenta criar outra
- **THEN** a API responde 409 com uma mensagem que diz o limite, e nada é gravado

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

### Requirement: Quantidade máxima de pagamentos de fatura
Cada conta SHALL ter no máximo 2.000 pagamentos de fatura, com o mesmo comportamento dos outros limites de quantidade.

#### Scenario: Acima do limite
- **WHEN** uma conta com 2.000 pagamentos tenta registrar outro
- **THEN** a API responde 409 com uma mensagem que diz o limite, e nada é gravado
