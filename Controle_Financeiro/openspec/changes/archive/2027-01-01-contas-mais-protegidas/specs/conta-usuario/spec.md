## ADDED Requirements

### Requirement: Senha nova cancela a troca de e-mail em aberto
Quando a senha da conta é trocada, redefinida ou apagada, o sistema MUST cancelar os links de troca de e-mail dela que ainda não foram usados, junto com a mudança da senha. Os links de outras contas MUST NOT mudar.

#### Scenario: Senha trocada no Perfil
- **WHEN** a conta tem um pedido de troca de e-mail em aberto e a pessoa troca a senha
- **THEN** o link daquele pedido é recusado e o e-mail da conta continua o mesmo

#### Scenario: Senha redefinida pelo link
- **WHEN** a conta tem um pedido de troca de e-mail em aberto e a pessoa cria outra senha por "Esqueci minha senha"
- **THEN** o link daquele pedido é recusado e o e-mail da conta continua o mesmo

#### Scenario: Novo pedido depois da troca
- **WHEN** a pessoa pede a troca de e-mail de novo, com a senha nova
- **THEN** o link novo funciona

### Requirement: Limite diário de e-mails de confirmação por conta e por IP
Em 24 horas, o sistema SHALL enviar no máximo 5 e-mails de confirmação ou de troca de e-mail para a mesma conta, e SHALL aceitar no máximo 20 cadastros e pedidos de outro link vindos do mesmo IP. Acima disso, a API SHALL responder 429, e nenhum e-mail sai. Os dois limites SHALL ser ajustáveis pelo ambiente.

#### Scenario: Conta que já recebeu 5
- **WHEN** a conta recebeu 5 e-mails nas últimas 24 horas e pede outro
- **THEN** a API responde 429, e as outras contas continuam recebendo

#### Scenario: Muitos pedidos do mesmo IP
- **WHEN** o mesmo IP passa de 20 cadastros e pedidos de link em 24 horas
- **THEN** a API responde 429, e quem usa outro IP continua se cadastrando
