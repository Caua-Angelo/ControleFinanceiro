# Spec Delta

## MODIFIED Requirements

### Requirement: E-mail único no cadastro
O cadastro SHALL comparar o e-mail sem diferenciar maiúsculas de minúsculas e ignorando espaços nas pontas. O sistema MUST NOT criar uma segunda conta para um e-mail já cadastrado, mesmo que os pedidos cheguem ao mesmo tempo.

#### Scenario: Mesmo e-mail com maiúsculas
- **WHEN** existe a conta `ana@teste.com` e alguém tenta cadastrar `ANA@Teste.com`
- **THEN** a API responde 409 e nenhuma conta nova é criada

#### Scenario: Dois cadastros ao mesmo tempo
- **WHEN** dois cadastros com o mesmo e-mail são gravados no mesmo instante
- **THEN** só uma conta é criada e o outro pedido recebe "E-mail já cadastrado."
