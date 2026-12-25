## MODIFIED Requirements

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
