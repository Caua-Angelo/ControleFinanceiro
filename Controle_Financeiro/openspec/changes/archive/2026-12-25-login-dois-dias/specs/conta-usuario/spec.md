## ADDED Requirements

### Requirement: Duração do login
O login SHALL valer por 2 dias a partir do momento em que a pessoa entra, e o uso do site MUST NOT prolongar esse prazo. Depois disso, a API SHALL responder 401 e o site SHALL voltar para a tela de login.

#### Scenario: Dentro do prazo
- **WHEN** a pessoa entrou há 1 dia e abre o Octapod no mesmo aparelho
- **THEN** ela vê os dados sem digitar a senha

#### Scenario: Prazo vencido
- **WHEN** a pessoa entrou há mais de 2 dias e abre o Octapod
- **THEN** aparece a tela de login

#### Scenario: Senha trocada antes do prazo
- **WHEN** a pessoa troca a senha pelo link de recuperação 1 hora depois de entrar em outro aparelho
- **THEN** o login do outro aparelho para de valer na hora
