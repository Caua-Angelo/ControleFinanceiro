# privacidade Specification

## Purpose

Define a página pública com a política de privacidade do Octapod, para que qualquer pessoa saiba, antes de criar a conta, quais dados o site guarda e como pedir ou apagar os seus.

## Requirements

### Requirement: Página de política de privacidade
O site SHALL ter a página `/privacidade`, aberta sem login, em português simples. Ela SHALL dizer quais dados são guardados e para quê, quais empresas participam, o que fica no navegador, por quanto tempo as cópias de segurança existem, como excluir a conta e qual é o contato, com a data da última atualização. Para quem entrou, a página SHALL ter o menu e o rodapé das outras telas. Sem login, SHALL ter o mesmo cabeçalho da página de contato.

#### Scenario: Antes de criar a conta
- **WHEN** a pessoa está no cadastro e clica em "Política de privacidade"
- **THEN** a página abre sem pedir login, com "Entrar" e "Criar conta" no topo

#### Scenario: Com a conta aberta
- **WHEN** a pessoa clica no link do rodapé
- **THEN** a página abre com o menu do site, e a sessão continua aberta

### Requirement: Mensagem de contato na política
A Política de privacidade SHALL dizer que o nome, o e-mail e o texto enviados pela página de contato vão por e-mail a quem cuida do site, quais empresas participam e como pedir para apagá-los. Ela SHALL ter um link para a página de contato.

#### Scenario: Antes de escrever
- **WHEN** a pessoa abre "Privacidade" na página de contato
- **THEN** ela lê o que acontece com a mensagem e como pedir para apagá-la

### Requirement: O que quem cuida do site vê
A Política de privacidade SHALL dizer que quem cuida do site vê, numa página só dele, o nome, o e-mail, a data de cadastro, a forma de entrar e a quantidade de lançamentos de cada conta, e que essa página não mostra valores nem lançamentos.

#### Scenario: Dúvida sobre os próprios dados
- **WHEN** a pessoa abre a Política de privacidade
- **THEN** ela lê quais dados da conta aparecem para quem cuida do site

### Requirement: Último acesso e ações na política
A Política de privacidade SHALL dizer que o site guarda o dia do último acesso e para quê, e que quem cuida do site pode desconectar, bloquear ou excluir uma conta.

#### Scenario: Dúvida sobre o acesso
- **WHEN** a pessoa abre a Política de privacidade
- **THEN** ela lê que só o dia do último acesso é guardado

### Requirement: Google na política de privacidade
A página `/privacidade` SHALL dizer que, para quem entra pelo Google, o Octapod recebe e guarda o nome, o e-mail e um identificador da conta do Google, e não acessa mais nada dela.

#### Scenario: Antes de usar o botão
- **WHEN** a pessoa abre a política antes de entrar pelo Google
- **THEN** ela vê o que o Octapod recebe do Google e para quê
