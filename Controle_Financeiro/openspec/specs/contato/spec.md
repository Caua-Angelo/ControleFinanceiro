# contato Specification

## Purpose

Deixar qualquer pessoa, com ou sem conta, escrever para quem cuida do Octapod e receber a resposta por e-mail.

## Requirements

### Requirement: Página de contato
O site SHALL ter a página `/contato`, aberta com ou sem login, com os campos nome, e-mail, assunto e mensagem. O assunto SHALL ser um entre Dúvida, Problema, Sugestão e Minha conta, e um SHALL estar sempre escolhido. A mensagem SHALL ter no máximo 1.000 letras, com a contagem à vista. A página SHALL mostrar o e-mail do Octapod e os links para a Conheça e para a Política de privacidade, e MUST NOT prometer prazo de resposta.

#### Scenario: Conta aberta
- **WHEN** a pessoa com a conta aberta entra em `/contato`
- **THEN** a página abre com o cabeçalho do site e o nome e o e-mail da conta já preenchidos

#### Scenario: Sem login
- **WHEN** alguém sem login, com o login vencido ou com o e-mail por confirmar entra em `/contato`
- **THEN** a página abre sem pedir login, com os campos vazios

#### Scenario: Trocar o assunto
- **WHEN** a pessoa escolhe "Problema"
- **THEN** o cartão ao lado e a dica da mensagem mudam para esse assunto

### Requirement: Envio da mensagem
A mensagem SHALL ser enviada por e-mail a quem cuida do site, com o nome, o e-mail, o assunto e o texto, e a resposta a esse e-mail SHALL ir para a pessoa. Ela MUST NOT ser guardada no banco nem nos registros da API. A tela SHALL dizer que a mensagem foi enviada só depois que o servidor de e-mail a aceitar.

#### Scenario: Mensagem enviada
- **WHEN** a pessoa preenche tudo e envia
- **THEN** a tela diz "Mensagem enviada" e para qual e-mail vai a resposta

#### Scenario: Envio que falha
- **WHEN** o servidor de e-mail não aceita a mensagem
- **THEN** a tela avisa, mostra o e-mail do Octapod e mantém o que a pessoa escreveu

#### Scenario: Campo inválido
- **WHEN** a API recebe um campo vazio, um e-mail inválido, um assunto desconhecido ou uma mensagem com mais de 1.000 letras
- **THEN** ela responde 400 com o que corrigir, e nada é enviado

### Requirement: Limites do contato
A API SHALL aceitar no máximo 5 mensagens por IP a cada 15 minutos e 50 por dia, somando todas as pessoas. Acima disso, SHALL responder 429 sem enviar nada.

#### Scenario: Muitas mensagens do mesmo IP
- **WHEN** o mesmo IP envia a 6ª mensagem em 15 minutos
- **THEN** a API responde 429 com "Muitas tentativas. Tente de novo em alguns minutos."

#### Scenario: Teto do dia
- **WHEN** chega a 51ª mensagem do dia
- **THEN** a API responde 429 com o e-mail do Octapod, para a pessoa escrever por lá

### Requirement: Caminhos até o contato
"Contato" SHALL aparecer no menu da conta, no rodapé das telas logadas, no login e no rodapé da página Conheça.

#### Scenario: Quem não consegue entrar
- **WHEN** a pessoa clica em "Contato" no login
- **THEN** a página de contato abre sem pedir login
