## ADDED Requirements

### Requirement: Identificação da conta
A tela "Perfil" SHALL mostrar as iniciais, o nome e o e-mail da conta em destaque, ao lado dos formulários no computador e acima deles no celular. O nome em destaque SHALL mudar só depois de salvo.

#### Scenario: Nome composto
- **WHEN** a conta é de "Ana Maria Souza"
- **THEN** as iniciais são "AS"

#### Scenario: Editando o nome
- **WHEN** a pessoa digita outro nome e ainda não salvou
- **THEN** o destaque continua com o nome atual
