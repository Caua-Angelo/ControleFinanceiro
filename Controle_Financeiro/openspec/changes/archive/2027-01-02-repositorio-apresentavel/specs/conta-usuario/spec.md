## ADDED Requirements

### Requirement: Tamanho da senha no cadastro
O cadastro MUST recusar senha com menos de 8 caracteres.

#### Scenario: Senha curta
- **WHEN** alguém tenta criar a conta com uma senha de 7 caracteres
- **THEN** a conta não é criada e a tela diz o mínimo
