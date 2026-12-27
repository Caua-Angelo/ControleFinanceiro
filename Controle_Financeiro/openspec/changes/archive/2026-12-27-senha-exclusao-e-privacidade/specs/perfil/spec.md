## ADDED Requirements

### Requirement: Trocar a senha
A tela "Perfil" SHALL permitir trocar a senha informando a senha atual, a nova e a confirmação. A nova MUST ter no mínimo 8 caracteres. Depois da troca, todas as sessões e os links de recuperação em aberto MUST deixar de valer, e o site SHALL ir para o login.

#### Scenario: Troca certa
- **WHEN** a pessoa informa a senha atual certa e uma nova válida
- **THEN** o site vai para o login com "Senha alterada. Entre com a nova senha.", a antiga não entra mais e os outros aparelhos saem da conta

#### Scenario: Senha atual errada
- **WHEN** a senha atual está errada
- **THEN** o app mostra "Senha incorreta.", nada muda e a sessão continua aberta

#### Scenario: Confirmação diferente
- **WHEN** a nova senha e a confirmação são diferentes
- **THEN** o app mostra "As senhas não conferem." e não envia o pedido

### Requirement: Excluir a conta
A tela "Perfil" SHALL permitir excluir a conta. Antes, SHALL avisar que não dá para desfazer, sugerir exportar os lançamentos e pedir a senha. A exclusão MUST apagar a conta e todos os dados dela, tudo ou nada, e MUST NOT mudar os dados de outras contas.

#### Scenario: Conta com cartão e compra parcelada
- **WHEN** a pessoa confirma com a senha certa em uma conta com transações, cartões, compras parceladas, recorrências, limites e metas
- **THEN** nada da conta continua no banco, o site vai para o login e avisa que a conta foi excluída

#### Scenario: Senha errada
- **WHEN** a senha está errada
- **THEN** o app mostra "Senha incorreta." e nada é apagado

#### Scenario: Pedido sem a senha
- **WHEN** a API recebe um pedido de exclusão sem a senha
- **THEN** ela responde 400 e nada é apagado

#### Scenario: Desistir
- **WHEN** a pessoa fecha a janela sem confirmar
- **THEN** nada é apagado
