## ADDED Requirements

### Requirement: Senha nova cancela a troca de e-mail em aberto
Quando a senha da conta é trocada, redefinida ou apagada, o sistema MUST cancelar os links de troca de e-mail dela que ainda não foram usados, junto com a mudança da senha. Os links de outras contas MUST NOT mudar.

#### Scenario: Senha trocada no Perfil
- **WHEN** a conta tem um pedido de troca de e-mail em aberto e a pessoa troca a senha
- **THEN** o link daquele pedido é recusado e o e-mail da conta continua o mesmo

#### Scenario: Senha redefinida pelo link
- **WHEN** a conta tem um pedido de troca de e-mail em aberto e a pessoa cria outra senha por "Esqueci minha senha"
- **THEN** o link daquele pedido é recusado e o e-mail da conta continua o mesmo

#### Scenario: Novo pedido depois da troca
- **WHEN** a pessoa pede a troca de e-mail de novo, com a senha nova
- **THEN** o link novo funciona

### Requirement: Limite diário de e-mails de confirmação por conta e por IP
Em 24 horas, o sistema SHALL enviar no máximo 5 e-mails de confirmação ou de troca de e-mail para a mesma conta, e SHALL aceitar no máximo 20 cadastros e pedidos de outro link vindos do mesmo IP. Acima disso, a API SHALL responder 429, e nenhum e-mail sai. Os dois limites SHALL ser ajustáveis pelo ambiente.

#### Scenario: Conta que já recebeu 5
- **WHEN** a conta recebeu 5 e-mails nas últimas 24 horas e pede outro
- **THEN** a API responde 429, e as outras contas continuam recebendo

#### Scenario: Muitos pedidos do mesmo IP
- **WHEN** o mesmo IP passa de 20 cadastros e pedidos de link em 24 horas
- **THEN** a API responde 429, e quem usa outro IP continua se cadastrando

## MODIFIED Requirements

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
