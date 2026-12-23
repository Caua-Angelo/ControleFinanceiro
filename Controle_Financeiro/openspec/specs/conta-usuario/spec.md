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

### Requirement: Limite de tentativas no login e no cadastro
A API SHALL aceitar no máximo 10 tentativas de login e 5 de cadastro por IP a cada 15 minutos. Acima do limite, ela SHALL responder 429 com a mensagem "Muitas tentativas. Tente de novo em alguns minutos.", e a tela SHALL mostrar essa mensagem.

#### Scenario: Muitas tentativas de login
- **WHEN** o mesmo IP faz a 11ª tentativa de login em 15 minutos
- **THEN** a API responde 429, mesmo com a senha certa, e a tela mostra a mensagem de muitas tentativas

#### Scenario: Muitos cadastros
- **WHEN** o mesmo IP faz o 6º cadastro em 15 minutos
- **THEN** a API responde 429 e nenhuma conta é criada

### Requirement: Contagem separada por visitante
Os limites SHALL contar cada visitante pelo IP real informado pelo proxy. Um cabeçalho escrito pelo visitante MUST NOT zerar a contagem, e o limite de um IP MUST NOT bloquear outro.

#### Scenario: Visitante troca o X-Forwarded-For
- **WHEN** o mesmo IP muda o `X-Forwarded-For` a cada tentativa
- **THEN** a contagem continua a mesma e o limite vale normalmente

#### Scenario: Outro visitante
- **WHEN** um IP atinge o limite e outro IP tenta entrar
- **THEN** o segundo entra normalmente
