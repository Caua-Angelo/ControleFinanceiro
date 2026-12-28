## MODIFIED Requirements

### Requirement: Token de recuperação de uso único
Para cada pedido de uma conta existente, o sistema SHALL gerar um token aleatório com pelo menos 256 bits de um gerador criptográfico. O banco MUST guardar só o hash do token, nunca o token em si. O token SHALL valer por 30 minutos a partir do pedido e SHALL deixar de valer depois de usado uma vez. Um pedido novo para a mesma conta SHALL invalidar os tokens anteriores ainda não usados.

#### Scenario: Token guardado só como hash
- **WHEN** um token de recuperação é gerado
- **THEN** o banco tem o hash do token e a data de validade, e o token enviado no e-mail não aparece em nenhuma coluna

#### Scenario: Token vencido
- **WHEN** a pessoa usa um link com mais de 30 minutos
- **THEN** a troca é recusada com a mensagem "Este link não vale mais: ele venceu ou já foi usado. Peça um novo." e a senha não muda

#### Scenario: Token já usado
- **WHEN** a pessoa usa de novo um link com o qual já trocou a senha
- **THEN** a troca é recusada com a mesma mensagem de link inválido ou expirado

#### Scenario: Pedido novo invalida o anterior
- **WHEN** a pessoa pede a recuperação duas vezes e usa o link do primeiro e-mail
- **THEN** a troca é recusada, e só o link do segundo e-mail funciona

#### Scenario: Token inexistente ou alterado
- **WHEN** a pessoa usa um link com um token que não existe
- **THEN** a troca é recusada com a mesma mensagem de link inválido ou expirado
