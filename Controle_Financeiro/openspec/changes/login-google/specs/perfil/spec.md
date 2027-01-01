## ADDED Requirements

### Requirement: Criar a primeira senha
Numa conta sem senha, as seções de senha, de troca de e-mail e de exclusão do Perfil SHALL mostrar "Criar senha" no lugar dos campos que pedem a senha atual. O botão SHALL enviar ao e-mail da conta o link de nova senha.

#### Scenario: Conta criada pelo Google
- **WHEN** a pessoa abre "Senha" no Perfil e clica em "Criar senha"
- **THEN** o link chega ao e-mail dela e, depois de criar a senha, ela entra com a senha ou com o Google

#### Scenario: Excluir sem ter senha
- **WHEN** a API recebe o pedido de exclusão de uma conta sem senha
- **THEN** ela recusa, e nada é apagado
