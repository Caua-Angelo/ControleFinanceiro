# emails Specification

## Purpose

Fazer os e-mails do Octapod terem a cara da marca e continuarem legíveis em qualquer programa de e-mail.

## Requirements

### Requirement: Visual da marca nos e-mails
Os e-mails de recuperação de senha, confirmação do cadastro, troca de e-mail e aviso de troca SHALL usar o mesmo modelo, com o polvo, o nome Octapod e as cores da marca. Sem as imagens, todo o conteúdo MUST continuar legível.

#### Scenario: E-mail com imagens bloqueadas
- **WHEN** o programa de e-mail não carrega imagens
- **THEN** o nome Octapod, o texto e o botão continuam aparecendo

### Requirement: Botão com endereço de reserva
Todo e-mail com link SHALL ter um botão que diz a ação e, abaixo, o mesmo endereço por extenso.

#### Scenario: Recuperação de senha
- **WHEN** a pessoa recebe o e-mail de recuperação
- **THEN** ele tem o botão "Criar nova senha" e o endereço por extenso, os dois com o mesmo link

#### Scenario: Aviso sem link
- **WHEN** o e-mail antigo recebe o aviso de troca
- **THEN** a mensagem não tem botão de ação

### Requirement: Versão em texto
Todo e-mail SHALL levar uma versão em texto puro com o mesmo conteúdo, o link completo, a validade e o aviso para quem não fez o pedido.

#### Scenario: Programa que só mostra texto
- **WHEN** a pessoa abre o e-mail em um programa sem HTML
- **THEN** ela lê a mensagem inteira e consegue copiar o link

### Requirement: Endereço de resposta
Com um endereço de resposta configurado, todo e-mail enviado a uma conta SHALL levá-lo, para que as respostas cheguem a uma caixa de entrada. Sem ele, as respostas vão para o remetente. A mensagem de contato SHALL levar, no lugar dele, o e-mail de quem a escreveu.

#### Scenario: Resposta ao aviso de troca
- **WHEN** há um endereço de resposta configurado e a pessoa responde ao aviso
- **THEN** a resposta vai para esse endereço

#### Scenario: Resposta a uma mensagem de contato
- **WHEN** quem cuida do site responde ao e-mail de uma mensagem de contato
- **THEN** a resposta vai para a pessoa que escreveu, e não para o endereço configurado

### Requirement: Nome tratado como texto
O nome da pessoa MUST aparecer no e-mail como texto, sem ser interpretado como HTML.

#### Scenario: Nome com código
- **WHEN** a conta tem o nome `<a href="https://site.test">Clique</a>`
- **THEN** o e-mail mostra esses caracteres e não cria um link
