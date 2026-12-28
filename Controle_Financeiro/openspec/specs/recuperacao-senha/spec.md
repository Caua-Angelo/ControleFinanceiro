# recuperacao-senha Specification

## Purpose

Permitir que quem esqueceu a senha volte à própria conta por um link enviado ao e-mail cadastrado, sem revelar quais e-mails têm conta, sem guardar segredos em texto puro e encerrando as sessões antigas depois da troca.

## Requirements

### Requirement: Link "Esqueci minha senha" no login
A tela de login SHALL mostrar o link "Esqueci minha senha", que leva à tela de pedido de recuperação, acessível sem estar logado. A tela de pedido SHALL ter um campo de e-mail e um link de volta ao login.

#### Scenario: Abrir a recuperação pelo login
- **WHEN** a pessoa clica em "Esqueci minha senha" na tela de login
- **THEN** abre a tela de pedido de recuperação com o campo de e-mail, sem exigir login

### Requirement: Pedido de recuperação com resposta neutra
O pedido de recuperação SHALL responder sempre com o mesmo código HTTP e a mesma mensagem ("Se o e-mail estiver cadastrado, você vai receber um link para criar uma nova senha."), exista ou não uma conta com o e-mail informado. O sistema MUST NOT revelar, pela resposta, pela mensagem na tela ou por diferença perceptível de tempo de resposta, se o e-mail tem conta. O e-mail SHALL ser comparado sem diferenciar maiúsculas de minúsculas e ignorando espaços nas pontas.

#### Scenario: E-mail cadastrado
- **WHEN** a pessoa pede a recuperação com um e-mail que tem conta
- **THEN** a resposta é a mensagem neutra e um e-mail com o link de nova senha é enviado para esse endereço

#### Scenario: E-mail não cadastrado
- **WHEN** a pessoa pede a recuperação com um e-mail que não tem conta
- **THEN** a resposta é exatamente a mesma mensagem neutra, com o mesmo código HTTP, e nenhum e-mail é enviado

#### Scenario: E-mail com maiúsculas e espaços
- **WHEN** a pessoa informa " Fulano@Exemplo.com " e a conta foi cadastrada como "fulano@exemplo.com"
- **THEN** o pedido é tratado como da conta "fulano@exemplo.com"

#### Scenario: E-mail em formato inválido
- **WHEN** a pessoa envia um texto que não é um e-mail
- **THEN** a tela avisa que o e-mail é inválido antes de enviar, e a API, se receber, responde com erro de validação sem dizer nada sobre contas

### Requirement: Token de recuperação de uso único
Para cada pedido de uma conta existente, o sistema SHALL gerar um token aleatório com pelo menos 256 bits de um gerador criptográfico. O banco MUST guardar só o hash do token, nunca o token em si. O token SHALL valer por 30 minutos a partir do pedido e SHALL deixar de valer depois de usado uma vez. Um pedido novo para a mesma conta SHALL invalidar os tokens anteriores ainda não usados.

#### Scenario: Token guardado só como hash
- **WHEN** um token de recuperação é gerado
- **THEN** o banco tem o hash do token e a data de validade, e o token enviado no e-mail não aparece em nenhuma coluna

#### Scenario: Token vencido
- **WHEN** a pessoa usa um link com mais de 30 minutos
- **THEN** a troca é recusada com a mensagem "Este link não vale mais: ele venceu ou já foi usado. Peça um novo." e a senha não muda

#### Scenario: Token já usado
- **WHEN** a pessoa usa de novo um link com o qual já trocou a senha
- **THEN** a troca é recusada com a mesma mensagem de link inválido ou expirado

#### Scenario: Pedido novo invalida o anterior
- **WHEN** a pessoa pede a recuperação duas vezes e usa o link do primeiro e-mail
- **THEN** a troca é recusada, e só o link do segundo e-mail funciona

#### Scenario: Token inexistente ou alterado
- **WHEN** a pessoa usa um link com um token que não existe
- **THEN** a troca é recusada com a mesma mensagem de link inválido ou expirado

### Requirement: Link por e-mail para a tela de nova senha
O e-mail de recuperação SHALL ter um link para a tela de nova senha do front-end, com a URL base vinda da configuração do ambiente. O token SHALL ir no fragmento da URL (depois do `#`), para não chegar aos logs do servidor que hospeda o front nem ao cabeçalho Referer. O e-mail SHALL dizer que o link vale por 30 minutos e que, se a pessoa não pediu, pode ignorar a mensagem.

#### Scenario: Conteúdo do e-mail
- **WHEN** o e-mail de recuperação é enviado
- **THEN** ele tem o link `<URL do front>/redefinir-senha#token=<token>`, o aviso de validade de 30 minutos e o aviso para ignorar se não foi a pessoa que pediu

### Requirement: Tela de nova senha
A tela de nova senha SHALL pedir a nova senha e a confirmação, com as regras do cadastro (mínimo de 8 caracteres), validadas na tela e na API. A tela SHALL tirar o token da URL ao abrir e, depois da troca, levar ao login com a mensagem "Senha alterada. Entre com a nova senha.".

#### Scenario: Troca bem-sucedida
- **WHEN** a pessoa abre um link válido, digita duas vezes uma senha de 8 caracteres ou mais e confirma
- **THEN** a senha muda, o token deixa de valer e a pessoa vai para o login com a mensagem de senha alterada

#### Scenario: Entrar com a senha nova
- **WHEN** a pessoa troca a senha e faz login
- **THEN** a senha nova funciona e a senha antiga é recusada

#### Scenario: Confirmação diferente
- **WHEN** a nova senha e a confirmação são diferentes
- **THEN** a tela avisa que as senhas não conferem e não chama a API

#### Scenario: Senha curta
- **WHEN** a nova senha tem menos de 8 caracteres
- **THEN** a tela avisa da regra de 8 caracteres e não chama a API; se a API receber, recusa com erro de validação e o token continua valendo

#### Scenario: Tela aberta sem token
- **WHEN** a pessoa abre `/redefinir-senha` sem token
- **THEN** a tela mostra que o link é inválido e oferece o link para pedir um novo

### Requirement: Limite de tentativas
As rotas de pedido e de troca SHALL ter limite de requisições por IP: no máximo 5 pedidos e 10 trocas a cada 15 minutos. Acima do limite, a API SHALL responder 429 com a mensagem "Muitas tentativas. Tente de novo em alguns minutos.". Além disso, o sistema SHALL gerar no máximo 3 tokens por hora para o mesmo e-mail; acima disso o pedido recebe a mesma resposta neutra, sem gerar token nem enviar e-mail.

#### Scenario: Muitos pedidos do mesmo IP
- **WHEN** o mesmo IP faz o 6º pedido de recuperação em 15 minutos
- **THEN** a API responde 429 com a mensagem de muitas tentativas, e a tela mostra essa mensagem

#### Scenario: Muitos pedidos para o mesmo e-mail
- **WHEN** chega o 4º pedido em uma hora para o mesmo e-mail cadastrado, de IPs diferentes
- **THEN** a resposta é a mensagem neutra de sempre, e nenhum token novo é gerado nem e-mail enviado

### Requirement: Sessões antigas encerradas após a troca
Depois de trocar a senha pela recuperação, todo JWT emitido antes da troca SHALL ser recusado pela API com 401, em qualquer aparelho. Um login feito depois da troca SHALL funcionar normalmente.

#### Scenario: Token de antes da troca
- **WHEN** a pessoa está logada num aparelho, troca a senha pela recuperação em outro e volta ao primeiro
- **THEN** a próxima chamada do primeiro aparelho recebe 401 e a tela volta para o login

#### Scenario: Login depois da troca
- **WHEN** a pessoa faz login com a senha nova
- **THEN** o JWT novo é aceito normalmente

### Requirement: Logs sem dados sensíveis
Os logs da API MUST NOT conter senha, nova senha, token de recuperação, hash de senha ou hash de token, nem o e-mail informado no pedido de recuperação. Isso vale para os registros de erro que hoje copiam o corpo da requisição, incluindo o login com senha errada. Os eventos do fluxo de recuperação SHALL ser registrados só com dados não sensíveis (tipo do evento, data, id do usuário quando existir).

#### Scenario: Login com senha errada
- **WHEN** alguém tenta entrar com uma senha errada
- **THEN** o log do erro mostra a rota e o motivo, com o valor da senha mascarado

#### Scenario: Troca com token inválido
- **WHEN** alguém tenta trocar a senha com um token inválido
- **THEN** o log mostra o evento sem o token e sem a senha enviada

### Requirement: Envio de e-mail configurável pelo ambiente
O envio de e-mail SHALL usar servidor, porta, usuário, senha e remetente vindos de variáveis de ambiente, sem nenhum segredo no código ou nos arquivos versionados. Sem essa configuração (desenvolvimento e testes), o sistema SHALL não enviar e-mail e registrar só no log de desenvolvimento que um e-mail seria enviado, sem o token completo. Falha no envio MUST NOT mudar a resposta neutra do pedido.

#### Scenario: Sem configuração de e-mail
- **WHEN** a API roda sem as variáveis de e-mail e alguém pede a recuperação de uma conta existente
- **THEN** nenhum e-mail sai, o token é gerado normalmente e a resposta é a mensagem neutra

#### Scenario: Provedor fora do ar
- **WHEN** o envio do e-mail falha
- **THEN** a resposta do pedido continua a mensagem neutra, e a falha vai para o log sem o token e sem o e-mail do destinatário

### Requirement: Troca de senha confirma o e-mail
Trocar a senha pelo link de recuperação SHALL confirmar o e-mail da conta, porque o link prova o acesso à caixa de entrada.

#### Scenario: Conta sem confirmação recuperada
- **WHEN** o dono do e-mail de uma conta sem confirmação troca a senha pelo link de recuperação
- **THEN** o e-mail fica confirmado, o modal não aparece mais, a senha nova entra e a senha usada no cadastro é recusada
