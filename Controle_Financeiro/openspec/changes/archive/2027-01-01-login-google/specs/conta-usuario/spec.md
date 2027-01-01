## ADDED Requirements

### Requirement: Entrar pelo Google
As telas de entrar e de criar conta SHALL ter o botão "Continuar com o Google" quando o Google estiver configurado. O login pelo Google SHALL seguir a mesma duração e abrir a mesma tela do login com senha. O Octapod MUST pedir ao Google só a identificação, o nome e o e-mail, e MUST NOT guardar chaves de acesso do Google.

#### Scenario: Conta nova
- **WHEN** a pessoa sem conta entra com um Gmail
- **THEN** a conta é criada com o nome e o e-mail do Google, já confirmada e sem senha, e a Visão geral abre

#### Scenario: Manter conectado
- **WHEN** a pessoa marca "Manter conectado por 30 dias" e entra pelo Google
- **THEN** o login vale por 30 dias

#### Scenario: Desistir no Google
- **WHEN** a pessoa cancela na página do Google
- **THEN** ela volta para a tela de entrar, sem login e sem conta criada

#### Scenario: Google não responde
- **WHEN** o Google está fora do ar ou recusa o código
- **THEN** a tela avisa que não foi possível entrar pelo Google, e o login com senha continua funcionando

#### Scenario: Google não configurado
- **WHEN** o site é publicado sem a configuração do Google
- **THEN** o botão não aparece

### Requirement: Uma conta só por pessoa
O sistema SHALL reconhecer a conta pelo identificador do Google. Na primeira vez, SHALL ligar o Google à conta que já tem o mesmo e-mail, só quando o Google responde por esse e-mail. O sistema MUST NOT criar uma segunda conta para o mesmo e-mail.

#### Scenario: Conta com senha
- **WHEN** a pessoa tem conta confirmada com o seu Gmail e entra pelo Google
- **THEN** ela entra na mesma conta, com os mesmos dados; a senha de antes deixa de valer, e os outros logins caem

#### Scenario: Senha criada depois de ligar
- **WHEN** a pessoa já entrou pelo Google, criou uma senha e entra pelo Google de novo
- **THEN** a senha continua valendo

#### Scenario: E-mail trocado no Octapod
- **WHEN** a pessoa já entrou pelo Google e depois trocou o e-mail da conta
- **THEN** o Google continua abrindo a mesma conta

#### Scenario: E-mail de outro provedor com conta existente
- **WHEN** a conta do Google usa um e-mail de outro provedor que já tem conta no Octapod
- **THEN** nada é ligado, e a tela pede para entrar com a senha

#### Scenario: E-mail de outro provedor sem conta
- **WHEN** a conta do Google usa um e-mail de outro provedor sem conta no Octapod
- **THEN** a conta é criada sem confirmação, e o link de confirmação é enviado

### Requirement: Proteção contra conta tomada
Ao ligar o Google a uma conta pela primeira vez, o sistema MUST apagar a senha, encerrar os logins abertos e cancelar a troca de e-mail em aberto dela, mesmo com o e-mail já confirmado. A API MUST recusar identidade com assinatura, destinatário, validade ou `nonce` errados, e endereço de volta fora da lista de sites do Octapod.

#### Scenario: E-mail cadastrado por outra pessoa
- **WHEN** alguém cadastrou o Gmail da Ana, com ou sem o e-mail confirmado, e a Ana entra pelo Google
- **THEN** a Ana entra, a senha cadastrada deixa de valer e os logins anteriores caem

#### Scenario: Volta sem pedido
- **WHEN** a tela de volta recebe um código que não veio de um pedido feito naquele navegador
- **THEN** ninguém entra, e a tela de entrar aparece

#### Scenario: Conta sem senha
- **WHEN** alguém tenta entrar com senha numa conta criada pelo Google
- **THEN** a API responde 401 com "E-mail ou senha incorretos."

#### Scenario: E-mail de outro provedor confirmado por outra pessoa
- **WHEN** a conta foi criada pelo Google sem confirmar o e-mail, e quem tem a caixa de entrada cria a senha pelo link
- **THEN** a conta do Google deixa de entrar nela
