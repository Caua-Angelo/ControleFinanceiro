## MODIFIED Requirements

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

### Requirement: Motivo da falha no login
A tela de login SHALL mostrar "E-mail ou senha incorretos." só quando a API recusar o e-mail ou a senha. Sem resposta da API, ou com erro interno dela, a tela SHALL mostrar "O Octapod não respondeu. Tente de novo em alguns minutos.".

#### Scenario: Senha errada
- **WHEN** a API responde 401
- **THEN** a tela mostra "E-mail ou senha incorretos."

#### Scenario: API fora do ar
- **WHEN** a API não responde ou responde 500 ou mais
- **THEN** a tela diz que o Octapod não respondeu e não fala em credenciais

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
- **THEN** ele é ignorado, e o site abre a aba Transações, como hoje
