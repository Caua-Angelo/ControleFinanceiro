# conta-usuario Specification

## Purpose

Garantir que cada e-mail identifique uma única conta, sem depender de como a pessoa digita, e que só quem tem acesso ao e-mail use a conta.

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

### Requirement: Modal até confirmar o e-mail
Enquanto o e-mail da conta não estiver confirmado, o site SHALL mostrar nas telas com login um modal com o e-mail da conta, a orientação de olhar o spam e as ações "Enviar link", "Já confirmei" e "Sair". O modal MUST NOT fechar de outra forma, e as páginas MUST NOT carregar dados por trás dele. Isso SHALL valer para contas novas e para as que já existiam.

#### Scenario: Login sem confirmação
- **WHEN** a pessoa entra com a senha certa em uma conta sem e-mail confirmado
- **THEN** o login é aceito e o modal aparece no lugar dos dados

#### Scenario: Tentativa de fechar
- **WHEN** a pessoa aperta Esc, clica fora do modal, recarrega a página ou abre outra tela com login
- **THEN** o modal continua aparecendo

#### Scenario: Confirmação em outro aparelho
- **WHEN** a pessoa confirma pelo celular e volta para a aba do computador ou clica em "Já confirmei"
- **THEN** o modal some e os dados carregam, sem novo login

#### Scenario: Ainda não confirmou
- **WHEN** a pessoa clica em "Já confirmei" sem ter confirmado
- **THEN** o modal continua e avisa que o e-mail ainda não foi confirmado

#### Scenario: Conta que já existia
- **WHEN** a pessoa entra com uma conta criada antes desta mudança e confirma o e-mail
- **THEN** todos os lançamentos dela continuam como estavam

#### Scenario: Pessoa logada durante a publicação
- **WHEN** a pessoa já estava logada e o site recebe da API o código `EMAIL_NAO_CONFIRMADO`
- **THEN** o modal aparece e a sessão continua aberta

### Requirement: API bloqueada até confirmar o e-mail
Enquanto o e-mail da conta não estiver confirmado, a API SHALL responder 403 com o código `EMAIL_NAO_CONFIRMADO` em todas as rotas com login, menos a consulta da própria conta e o envio do link de confirmação. Nenhum dado SHALL ser lido ou gravado pelas rotas bloqueadas. A confirmação SHALL valer na requisição seguinte, com o mesmo JWT.

#### Scenario: Chamada direta à API
- **WHEN** alguém usa o JWT de uma conta sem confirmação para criar uma transação, sem passar pelo site
- **THEN** a API responde 403 com o código `EMAIL_NAO_CONFIRMADO` e nada é gravado

#### Scenario: Depois de confirmar
- **WHEN** a mesma conta confirma o e-mail e repete a chamada com o mesmo JWT
- **THEN** a API aceita

### Requirement: Envio do link de confirmação
O cadastro SHALL enviar o link de confirmação e entrar na conta com o modal aberto. O modal SHALL permitir enviar outro link, sempre para o e-mail da conta logada. O sistema SHALL enviar no máximo 3 e-mails de confirmação por hora para a mesma conta e, acima disso, responder 429 com "Você já pediu vários links. Olhe o spam ou tente de novo em uma hora.". Falha no envio MUST NOT desfazer o cadastro.

#### Scenario: Cadastro novo
- **WHEN** a pessoa se cadastra com um e-mail sem conta
- **THEN** a conta é criada sem confirmação, o link é enviado e o modal aparece

#### Scenario: Conta que já existia
- **WHEN** a pessoa clica em "Enviar link" no modal
- **THEN** o link chega ao e-mail da conta e o modal avisa que foi enviado

#### Scenario: Muitos pedidos
- **WHEN** a pessoa pede outro link depois de 3 e-mails na última hora
- **THEN** a API responde 429, nenhum e-mail sai e o modal mostra a mensagem

#### Scenario: Provedor fora do ar no cadastro
- **WHEN** o envio falha durante o cadastro
- **THEN** a conta continua criada, a falha vai para o log sem o token e sem o e-mail, e a pessoa pode pedir outro link

### Requirement: Link de confirmação de uso único
O link SHALL levar um token aleatório de pelo menos 256 bits no fragmento da URL, valer por 24 horas e deixar de valer depois de usado. O banco MUST guardar só o hash do token. Um link novo SHALL invalidar os anteriores da mesma conta. O e-mail SHALL dizer a validade e que a pessoa pode ignorar a mensagem se não fez o cadastro. A tela do link SHALL funcionar sem login.

#### Scenario: Confirmação
- **WHEN** a pessoa abre um link válido e clica em "Confirmar e-mail"
- **THEN** o e-mail fica confirmado e a tela mostra "E-mail confirmado." com o botão para entrar no site

#### Scenario: Link aberto sem clicar
- **WHEN** um filtro de e-mail abre o link sem clicar no botão
- **THEN** o e-mail continua sem confirmação e o link continua valendo

#### Scenario: Link vencido, usado, substituído ou inexistente
- **WHEN** alguém tenta confirmar com um desses links
- **THEN** a API responde 400 com "Este link não vale mais: ele venceu ou já foi usado. Entre na sua conta para pedir outro." e a tela oferece ir para o login

#### Scenario: Link de um fluxo usado no outro
- **WHEN** alguém usa o token de confirmação na troca de senha, ou o de troca de senha na confirmação
- **THEN** a API recusa e nada muda na conta

### Requirement: Teto diário de e-mails de confirmação
O sistema SHALL enviar no máximo 200 e-mails de confirmação a cada 24 horas, somando todas as contas. Atingir o teto MUST NOT impedir os e-mails de recuperação de senha e SHALL ser registrado no log.

#### Scenario: Teto atingido
- **WHEN** 200 e-mails de confirmação já saíram nas últimas 24 horas e alguém pede outro pelo modal
- **THEN** a API responde 429 com "Não conseguimos enviar o link agora. Tente de novo mais tarde.", e um pedido de recuperação de senha continua sendo enviado

### Requirement: Limpeza das contas novas abandonadas
O sistema SHALL apagar as contas criadas depois desta mudança que passam mais de 7 dias sem confirmar, no processamento de um cadastro seguinte. Conta confirmada e conta criada antes desta mudança MUST NOT ser apagadas.

#### Scenario: Conta nova abandonada
- **WHEN** uma conta nova está há mais de 7 dias sem confirmar e chega outro cadastro
- **THEN** ela é apagada e o e-mail dela pode ser cadastrado de novo

#### Scenario: Conta antiga sem confirmação
- **WHEN** uma conta criada antes da mudança passa mais de 7 dias sem confirmar
- **THEN** ela e os lançamentos dela continuam existindo

### Requirement: Duração do login
A tela de login SHALL ter a opção "Manter conectado por 30 dias", desmarcada por padrão. O login SHALL valer por 30 dias com a opção marcada e por 2 dias sem ela, a partir do momento em que a pessoa entra. O uso do site MUST NOT prolongar esse prazo, e a API MUST NOT aceitar outro prazo pedido por quem entra. Depois do prazo, a API SHALL responder 401 e o site SHALL voltar para a tela de login.

#### Scenario: Dentro do prazo
- **WHEN** a pessoa entrou há 1 dia sem marcar a opção e abre o Octapod no mesmo aparelho
- **THEN** ela vê os dados sem digitar a senha

#### Scenario: Prazo vencido
- **WHEN** a pessoa entrou há mais de 2 dias sem marcar a opção e abre o Octapod
- **THEN** aparece a tela de login

#### Scenario: Manter conectado
- **WHEN** a pessoa entrou há 20 dias com a opção marcada e abre o Octapod no mesmo aparelho
- **THEN** ela vê os dados sem digitar a senha

#### Scenario: Prazo de 30 dias vencido
- **WHEN** a pessoa entrou há mais de 30 dias com a opção marcada, mesmo usando o site todo dia
- **THEN** aparece a tela de login

#### Scenario: Pedido sem a opção
- **WHEN** a API recebe um login sem informar a escolha
- **THEN** o login vale por 2 dias

#### Scenario: Senha trocada antes do prazo
- **WHEN** a pessoa troca a senha pelo link de recuperação 1 hora depois de entrar em outro aparelho, com ou sem a opção marcada
- **THEN** o login do outro aparelho para de valer na hora

### Requirement: Motivo da falha no login
A tela de login SHALL mostrar "E-mail ou senha incorretos." só quando a API recusar o e-mail ou a senha. Sem resposta da API, ou com erro interno dela, a tela SHALL mostrar "O Octapod não respondeu. Tente de novo em alguns minutos.".

#### Scenario: Senha errada
- **WHEN** a API responde 401
- **THEN** a tela mostra "E-mail ou senha incorretos."

#### Scenario: API fora do ar
- **WHEN** a API não responde ou responde 500 ou mais
- **THEN** a tela diz que o Octapod não respondeu e não fala em credenciais

### Requirement: Mostrar a senha
Todo campo de senha SHALL ter um botão que mostra e esconde o texto digitado. A senha SHALL começar escondida, o botão MUST funcionar pelo teclado e pelo leitor de tela, e acioná-lo MUST NOT enviar o formulário.

#### Scenario: Conferir o que digitou
- **WHEN** a pessoa digita a senha e aciona "Mostrar senha"
- **THEN** o texto aparece, o que foi digitado continua no campo, e o botão passa a ser "Esconder senha"

### Requirement: Campos reconhecidos pelo gerenciador de senhas
Os campos de e-mail e senha do login e do cadastro SHALL informar ao navegador o que são. No cadastro, a senha MUST ser informada como nova.

#### Scenario: Login com a senha salva
- **WHEN** a pessoa tem a senha salva no navegador e abre o login
- **THEN** o campo de e-mail está marcado como usuário e o de senha como senha atual

### Requirement: Aviso de login terminado
Quando o login deixa de valer durante o uso, a tela de entrar SHALL mostrar "Por segurança, seu acesso expirou. Entre de novo para continuar.". Depois de entrar, o site SHALL abrir a tela em que a pessoa estava. Sair pelo botão "Sair" MUST NOT mostrar o aviso nem guardar a tela.

#### Scenario: Prazo terminou na aba Cartões
- **WHEN** o login termina com a pessoa na aba Cartões, e ela entra de novo
- **THEN** a tela de entrar explica o motivo e o site volta para a aba Cartões

#### Scenario: Link aberto sem login
- **WHEN** a pessoa abre o endereço do Imposto de renda sem estar logada e entra
- **THEN** o site abre o Imposto de renda, sem o aviso de login terminado

#### Scenario: Endereço de fora
- **WHEN** o caminho guardado não é uma tela do Octapod
- **THEN** ele é ignorado, e o site abre a Visão geral

### Requirement: Cadastro só com o necessário
O cadastro SHALL pedir só nome, e-mail e senha.

#### Scenario: Criar a conta
- **WHEN** a pessoa informa nome, e-mail e senha válidos
- **THEN** a conta é criada sem data de nascimento

### Requirement: Visão geral depois de entrar
Depois do login ou do cadastro, o site SHALL abrir a Visão geral, a não ser que haja uma tela guardada para voltar. Quem já entrou e abre `/login` ou `/register` SHALL ir para a Visão geral.

#### Scenario: Conta nova
- **WHEN** a pessoa cria a conta e confirma o e-mail
- **THEN** ela vê a Visão geral com o guia "Primeiros passos"

#### Scenario: Já conectada
- **WHEN** uma pessoa conectada abre `/login`
- **THEN** a Visão geral abre, sem pedir a senha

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

### Requirement: Login em conta bloqueada
Com a senha certa ou pelo Google, o login de uma conta bloqueada SHALL ser recusado com "Esta conta está bloqueada. Fale com a gente pela página de contato.". Com a senha errada, a mensagem SHALL ser a mesma de qualquer conta. Trocar a senha MUST NOT desbloquear a conta. Uma conta bloqueada que não confirmou o e-mail MUST NOT ser apagada depois de 7 dias.

#### Scenario: Senha certa
- **WHEN** a pessoa entra com a senha certa numa conta bloqueada
- **THEN** ela não entra e vê o aviso do bloqueio

#### Scenario: Senha errada
- **WHEN** alguém tenta a senha errada numa conta bloqueada
- **THEN** aparece "E-mail ou senha incorretos.", sem falar do bloqueio

#### Scenario: Bloqueada sem confirmar
- **WHEN** uma conta nova bloqueada passa mais de 7 dias sem confirmar o e-mail
- **THEN** ela continua bloqueada, e o e-mail dela não pode ser cadastrado de novo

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

### Requirement: Tamanho da senha no cadastro
O cadastro MUST recusar senha com menos de 8 caracteres.

#### Scenario: Senha curta
- **WHEN** alguém tenta criar a conta com uma senha de 7 caracteres
- **THEN** a conta não é criada e a tela diz o mínimo
