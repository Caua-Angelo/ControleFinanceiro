## ADDED Requirements

### Requirement: Título de cada tela
A aba do navegador SHALL mostrar o nome da tela seguido de "Octapod".

#### Scenario: Abas do Resumo
- **WHEN** a pessoa abre a aba Transações
- **THEN** o título é "Transações · Octapod"

#### Scenario: Login
- **WHEN** a pessoa abre o login
- **THEN** o título é "Entrar · Octapod"

### Requirement: Link compartilhado
A página SHALL ter descrição, título e imagem do Octapod para quando o link é enviado numa conversa.

#### Scenario: Enviar o link
- **WHEN** alguém envia o endereço do site num aplicativo de mensagens
- **THEN** o aplicativo pode mostrar o nome, uma frase sobre o Octapod e o ícone do polvo
