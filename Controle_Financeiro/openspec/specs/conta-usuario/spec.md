# conta-usuario Specification

## Purpose

Garantir que cada e-mail identifique uma única conta, sem depender de como a pessoa digita.

## Requirements

### Requirement: E-mail único no cadastro
O cadastro SHALL comparar o e-mail sem diferenciar maiúsculas de minúsculas e ignorando espaços nas pontas. O sistema MUST NOT criar uma segunda conta para um e-mail já cadastrado, mesmo que os pedidos cheguem ao mesmo tempo.

#### Scenario: Mesmo e-mail com maiúsculas
- **WHEN** existe a conta `ana@teste.com` e alguém tenta cadastrar `ANA@Teste.com`
- **THEN** a API responde 409 e nenhuma conta nova é criada

#### Scenario: Dois cadastros ao mesmo tempo
- **WHEN** dois cadastros com o mesmo e-mail são gravados no mesmo instante
- **THEN** só uma conta é criada e o outro pedido recebe "E-mail já cadastrado."

### Requirement: Login sem diferenciar maiúsculas no e-mail
O login SHALL encontrar a conta sem diferenciar maiúsculas de minúsculas e ignorando espaços nas pontas do e-mail. A senha MUST continuar diferenciando maiúsculas de minúsculas.

#### Scenario: E-mail digitado com maiúsculas
- **WHEN** a conta é `ana@teste.com` e a pessoa entra com ` ANA@Teste.com ` e a senha certa
- **THEN** o login é aceito

#### Scenario: Senha com maiúsculas trocadas
- **WHEN** o e-mail está certo e a senha só muda nas maiúsculas
- **THEN** a API responde 401
