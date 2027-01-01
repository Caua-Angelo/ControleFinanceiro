# administrar-usuarios Specification

## ADDED Requirements

### Requirement: Último acesso
A lista SHALL mostrar o dia em que cada conta usou o site pela última vez. O sistema SHALL guardar só o dia, no horário de Brasília, sem hora, lugar ou aparelho. Uma falha ao guardar MUST NOT atrapalhar o uso da conta.

#### Scenario: Usou hoje
- **WHEN** a pessoa abre o site com login
- **THEN** o último acesso dela passa a ser hoje

#### Scenario: Sem acesso guardado
- **WHEN** a conta não foi usada desde que o site passou a guardar o acesso
- **THEN** aparece "Sem registro"

### Requirement: Desconectar
O dono SHALL poder encerrar todos os logins de uma conta. A pessoa SHALL poder entrar de novo com a mesma senha.

#### Scenario: Conta aberta em outro aparelho
- **WHEN** o dono desconecta a conta
- **THEN** o próximo pedido de cada aparelho dela volta para o login

### Requirement: Bloquear e desbloquear
O dono SHALL poder bloquear uma conta, o que encerra os logins e impede novos, e desbloqueá-la. Os dados MUST NOT mudar. A conta bloqueada SHALL aparecer marcada na lista.

#### Scenario: Bloqueio
- **WHEN** o dono bloqueia a conta
- **THEN** a pessoa sai de todos os aparelhos, e a lista mostra "Bloqueada"

#### Scenario: Desbloqueio
- **WHEN** o dono desbloqueia a conta
- **THEN** a pessoa entra com a mesma senha e encontra todos os dados

### Requirement: Excluir uma conta
O dono SHALL poder excluir uma conta com todos os dados dela, tudo ou nada, depois de digitar o e-mail dela e a própria senha. A API MUST conferir os dois. Os dados das outras contas MUST NOT mudar. A janela SHALL dizer que não dá para desfazer.

#### Scenario: Exclusão
- **WHEN** o e-mail e a senha conferem
- **THEN** nada da conta continua no banco, e ela sai da lista

#### Scenario: E-mail ou senha errados
- **WHEN** um dos dois não confere
- **THEN** nada é apagado, e a janela diz o que está errado

### Requirement: Conta do dono protegida
A API MUST recusar desconectar, bloquear e excluir a conta do dono por esta página.

#### Scenario: Pedido direto na API
- **WHEN** chega um pedido para bloquear a conta do dono
- **THEN** a API responde 409 e nada muda

### Requirement: Confirmação e registro das ações
Cada ação SHALL pedir confirmação numa janela com o nome da pessoa. A tela MUST NOT dizer que fez o que falhou. O log SHALL guardar só a ação, o id da conta e o resultado.

#### Scenario: Falha
- **WHEN** a API não consegue concluir a ação
- **THEN** a janela continua aberta com o aviso, e a lista não muda
