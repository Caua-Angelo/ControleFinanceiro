# Spec Delta

## ADDED Requirements

### Requirement: Cadastro pendente até confirmar o e-mail
O cadastro SHALL criar a conta como pendente e enviar ao e-mail informado um link de confirmação. A tela SHALL avisar que o link foi enviado, sugerir olhar o spam e oferecer o reenvio. Falha no envio MUST NOT desfazer o cadastro.

#### Scenario: Cadastro novo
- **WHEN** a pessoa se cadastra com um e-mail sem conta
- **THEN** a API responde 201, a conta fica pendente, o link é enviado e a tela mostra o aviso com a opção de reenviar

#### Scenario: Falha no envio
- **WHEN** o provedor de e-mail está fora do ar durante o cadastro
- **THEN** a conta fica pendente, a falha vai para o log sem o token e sem o e-mail, e a pessoa pode pedir o reenvio depois

### Requirement: Login só com e-mail confirmado
A API MUST NOT emitir JWT para conta pendente. Com a senha certa, ela SHALL responder 403 com "Confirme seu e-mail para entrar. Enviamos um link para a sua caixa de entrada.", e a tela SHALL mostrar essa mensagem com a opção de reenviar. Com a senha errada, a resposta SHALL ser a mesma de qualquer login recusado.

#### Scenario: Conta pendente com a senha certa
- **WHEN** a pessoa tenta entrar antes de confirmar, com a senha certa
- **THEN** a API responde 403 sem token, e a tela mostra o aviso e a opção de reenviar o link

#### Scenario: Conta pendente com a senha errada
- **WHEN** alguém tenta entrar em uma conta pendente com a senha errada
- **THEN** a API responde 401 com "Credenciais inválidas.", sem dizer que a conta está pendente

### Requirement: Contas anteriores continuam liberadas
As contas criadas antes desta mudança SHALL continuar entrando sem confirmar o e-mail e MUST NOT ser apagadas pela limpeza de contas pendentes.

#### Scenario: Conta antiga
- **WHEN** a pessoa entra com uma conta criada antes da mudança
- **THEN** o login funciona como antes

### Requirement: Link de confirmação de uso único
O link SHALL levar um token aleatório de pelo menos 256 bits no fragmento da URL, valer por 24 horas e deixar de valer depois de usado. O banco MUST guardar só o hash do token. Um link novo SHALL invalidar os anteriores da mesma conta. O e-mail SHALL dizer a validade e que a pessoa pode ignorar a mensagem se não fez o cadastro.

#### Scenario: Confirmação
- **WHEN** a pessoa abre um link válido e clica em "Confirmar e-mail"
- **THEN** a conta deixa de ser pendente e a pessoa vai para o login com "E-mail confirmado. Agora é só entrar."

#### Scenario: Link aberto sem clicar
- **WHEN** um filtro de e-mail abre o link sem clicar no botão
- **THEN** a conta continua pendente e o link continua valendo

#### Scenario: Link vencido, usado, substituído ou inexistente
- **WHEN** alguém tenta confirmar com um desses links
- **THEN** a API responde 400 com "Link inválido, expirado ou já usado. Se você já confirmou, é só entrar.", e a tela oferece ir para o login ou pedir outro link

#### Scenario: Link de um fluxo usado no outro
- **WHEN** alguém usa o token de confirmação na troca de senha, ou o de troca de senha na confirmação
- **THEN** a API recusa e nada muda na conta

### Requirement: Reenvio do link de confirmação
O pedido de reenvio SHALL responder sempre "Se houver um cadastro aguardando confirmação, você vai receber um novo link.", exista ou não a conta, esteja ela pendente ou não. A API SHALL aceitar no máximo 5 pedidos por IP a cada 15 minutos e responder 429 acima disso. O sistema SHALL enviar no máximo 3 e-mails de confirmação por hora para a mesma conta.

#### Scenario: Conta pendente
- **WHEN** a pessoa pede o reenvio para uma conta pendente
- **THEN** recebe a mensagem neutra e um link novo, e o link anterior deixa de valer

#### Scenario: Conta confirmada ou inexistente
- **WHEN** alguém pede o reenvio para um e-mail confirmado ou sem conta
- **THEN** a resposta é a mesma e nenhum e-mail é enviado

#### Scenario: Muitos reenvios para a mesma conta
- **WHEN** chega um pedido depois de 3 e-mails de confirmação enviados à conta na última hora
- **THEN** a resposta continua neutra e nenhum e-mail é enviado

### Requirement: Teto diário de e-mails de confirmação
O sistema SHALL enviar no máximo 200 e-mails de confirmação a cada 24 horas, somando todas as contas. Atingir o teto MUST NOT impedir os e-mails de recuperação de senha e SHALL ser registrado no log.

#### Scenario: Teto atingido
- **WHEN** 200 e-mails de confirmação já saíram nas últimas 24 horas e chega outro cadastro
- **THEN** a conta fica pendente sem envio, o log registra o teto, e um pedido de recuperação de senha continua sendo enviado

### Requirement: Limpeza das contas pendentes
O sistema SHALL apagar as contas que passam mais de 7 dias sem confirmar, no processamento de um cadastro seguinte. Conta confirmada MUST NOT ser apagada.

#### Scenario: Conta abandonada
- **WHEN** uma conta está pendente há mais de 7 dias e chega outro cadastro
- **THEN** a conta pendente é apagada e o e-mail dela pode ser cadastrado de novo

#### Scenario: Conta pendente recente
- **WHEN** uma conta está pendente há 6 dias
- **THEN** ela continua existindo e pode ser confirmada com um link válido
