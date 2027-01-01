# administrar-usuarios Specification

## Purpose

Deixar o dono ver quem usa o site e ajudar quem não consegue entrar, sem ver as finanças de ninguém.

## Requirements

### Requirement: Só o dono administra
A lista de contas e o envio de links SHALL funcionar só para a conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou sem essa configuração, a API MUST responder 404 sem fazer nada, e a tela MUST mostrar "Página não encontrada".

#### Scenario: Outra conta
- **WHEN** outra conta abre `/usuarios` ou chama as rotas direto na API
- **THEN** ela recebe "Página não encontrada", nenhum dado aparece e nenhum e-mail sai

#### Scenario: Sem login
- **WHEN** alguém sem login abre `/usuarios`
- **THEN** a tela vai para o login

### Requirement: Lista das contas
A página SHALL mostrar, de cada conta, nome, e-mail, data de cadastro, se o e-mail foi confirmado, se entra por senha, Google ou os dois, e a quantidade de lançamentos. Ela SHALL mostrar o total de contas e quantas faltam confirmar o e-mail. A conta do dono vem primeiro, marcada com "Você" e sem ações; depois, da mais nova para a mais antiga, com as sem data no fim.

#### Scenario: Conta antiga
- **WHEN** a conta não tem a data de cadastro guardada
- **THEN** aparece "Sem registro" no lugar da data

#### Scenario: Falha ao carregar
- **WHEN** a consulta falha
- **THEN** a página avisa e oferece tentar de novo

### Requirement: Sem dados financeiros
A página e a API da lista MUST NOT mostrar valores, lançamentos, cartões, metas, data de nascimento, senha embaralhada ou código do Google de nenhuma conta.

#### Scenario: Resposta da API
- **WHEN** o dono consulta a lista
- **THEN** a resposta leva só os campos da lista

### Requirement: Busca de contas
A página SHALL filtrar por parte do nome ou do e-mail, sem diferenciar maiúsculas nem acentos.

#### Scenario: Nome sem acento
- **WHEN** o dono digita "joao"
- **THEN** aparece a conta de João

#### Scenario: Nada encontrado
- **WHEN** nenhuma conta combina com a busca
- **THEN** aparece "Nenhuma conta encontrada."

### Requirement: Reenviar a confirmação
O dono SHALL poder reenviar o link de confirmação a uma conta com o e-mail por confirmar. Para conta já confirmada, a opção MUST NOT aparecer, e a API MUST NOT enviar nada.

#### Scenario: Reenvio
- **WHEN** o dono escolhe "Reenviar confirmação" e confirma na janela, que mostra o nome e o e-mail
- **THEN** o link vai para o e-mail da conta e a tela avisa que foi enviado

### Requirement: Enviar o link de nova senha
O dono SHALL poder enviar a uma conta o link de nova senha, ou o de criar senha, se ela só entra pelo Google. O link MUST NOT aparecer para o dono, e a senha atual SHALL continuar valendo até a pessoa usar o link.

#### Scenario: Pessoa que esqueceu a senha
- **WHEN** o dono envia o link e a pessoa o abre
- **THEN** ela escolhe a própria senha, e o dono não a vê

### Requirement: Limites e falhas no envio
Os envios do dono SHALL contar nos mesmos limites por conta e no mesmo teto diário dos pedidos da pessoa. A tela SHALL dizer se o limite foi atingido ou se o envio falhou, e MUST NOT dizer que enviou quando não enviou. O log SHALL guardar só o tipo do envio, o id da conta e o resultado.

#### Scenario: Muitos links
- **WHEN** a conta já recebeu 3 links do mesmo tipo na última hora
- **THEN** nenhum e-mail sai e a tela pede para tentar de novo em uma hora

#### Scenario: Serviço de e-mail fora do ar
- **WHEN** o envio falha
- **THEN** a tela avisa que o link não foi enviado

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
