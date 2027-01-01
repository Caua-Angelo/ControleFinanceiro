# perfil Specification

## Purpose

Definir como a pessoa vê e altera os dados da própria conta, inclusive o e-mail, sem risco de perder o acesso.

## Requirements

### Requirement: Alterar os dados pessoais
A tela "Perfil" SHALL mostrar o nome, a data de nascimento e o e-mail da conta logada, e SHALL permitir alterar o nome e a data de nascimento. A data de nascimento SHALL ser opcional e, quando informada, MUST NOT ser futura. A alteração MUST ser gravada no banco, e o nome MUST seguir as mesmas regras do cadastro.

#### Scenario: Trocar o nome
- **WHEN** a pessoa muda o nome e clica em "Salvar"
- **THEN** o app avisa que salvou, e o nome novo continua lá depois de recarregar a página

#### Scenario: Nome inválido
- **WHEN** a pessoa tenta salvar um nome com menos de 3 letras
- **THEN** nada é gravado e o app mostra o motivo

#### Scenario: Apagar a data de nascimento
- **WHEN** a pessoa limpa a data de nascimento e salva
- **THEN** a conta fica sem a data

### Requirement: Pedir a troca de e-mail
A pessoa SHALL poder pedir a troca informando o e-mail novo e a senha atual. O sistema SHALL enviar um link ao e-mail novo, e a conta MUST continuar com o e-mail antigo até o clique. Os limites de envio do link de confirmação SHALL valer também aqui.

#### Scenario: Pedido certo
- **WHEN** a pessoa informa um e-mail sem conta e a senha certa
- **THEN** o link chega ao e-mail novo, a tela avisa para abri-lo, e o login continua com o e-mail antigo

#### Scenario: Senha errada
- **WHEN** a senha atual está errada
- **THEN** nenhum e-mail sai, o app mostra "Senha incorreta." e a sessão continua aberta

#### Scenario: E-mail já usado
- **WHEN** o e-mail novo já é de outra conta, mesmo com maiúsculas diferentes
- **THEN** nenhum e-mail sai e o app mostra "E-mail já cadastrado."

#### Scenario: Muitos pedidos
- **WHEN** a pessoa pede outro link depois de 3 e-mails na última hora
- **THEN** a API responde 429 e nenhum e-mail sai

### Requirement: Concluir a troca pelo link
Ao confirmar pelo link, o e-mail da conta SHALL passar a ser o novo, já confirmado. As sessões abertas e os links de recuperação de senha em aberto MUST deixar de valer, e o e-mail antigo SHALL receber um aviso da troca. Os lançamentos da conta MUST NOT mudar.

#### Scenario: Confirmação
- **WHEN** a pessoa abre o link em até 24 horas e confirma
- **THEN** o login passa a ser com o e-mail novo e a mesma senha, o e-mail antigo não entra mais, e os lançamentos continuam iguais

#### Scenario: E-mail ocupado nesse intervalo
- **WHEN** outra conta é criada com o e-mail novo antes do clique
- **THEN** a troca é recusada e a conta continua com o e-mail antigo

#### Scenario: Link vencido ou substituído
- **WHEN** a pessoa abre um link vencido, já usado ou trocado por um mais novo
- **THEN** a API responde 400 e a conta continua com o e-mail antigo

### Requirement: Identificação da conta
A tela "Perfil" SHALL mostrar as iniciais, o nome e o e-mail da conta em destaque, ao lado dos formulários no computador e acima deles no celular. O nome em destaque SHALL mudar só depois de salvo.

#### Scenario: Nome composto
- **WHEN** a conta é de "Ana Maria Souza"
- **THEN** as iniciais são "AS"

#### Scenario: Editando o nome
- **WHEN** a pessoa digita outro nome e ainda não salvou
- **THEN** o destaque continua com o nome atual

### Requirement: Escolher a próxima fatura
A tela "Perfil" SHALL ter a opção "Abrir no próximo mês quando as faturas deste mês vencerem", desligada até a pessoa ligar. A mudança SHALL ser gravada na conta na hora e MUST NOT afetar outras contas.

#### Scenario: Outro aparelho
- **WHEN** a pessoa liga a opção no computador e abre o site no celular com a mesma conta
- **THEN** a opção aparece ligada e vale nos dois

#### Scenario: Falha ao gravar
- **WHEN** a API não grava a mudança
- **THEN** a opção volta ao estado anterior e o app avisa que não salvou

#### Scenario: Pedido sem o valor
- **WHEN** a API recebe um pedido que não diz se a opção fica ligada
- **THEN** ela responde 400 e a opção não muda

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

### Requirement: Uma seção por vez
A tela "Perfil" SHALL listar as seções Dados pessoais, Cartões, E-mail, Senha e Excluir a conta, e SHALL mostrar só o conteúdo da escolhida: ao lado da lista no computador e embaixo dela no celular. Sem escolha, SHALL abrir em Dados pessoais. A seção MUST NOT mudar sozinha.

#### Scenario: Escolher uma seção
- **WHEN** a pessoa clica em "Senha"
- **THEN** o formulário da senha aparece, os outros somem e "Senha" fica destacada na lista

#### Scenario: Recarregar e voltar
- **WHEN** a pessoa abre "Senha", depois "E-mail", recarrega a página e usa o Voltar do navegador
- **THEN** a página recarrega em "E-mail" e o Voltar abre "Senha"

#### Scenario: Seção desconhecida no endereço
- **WHEN** o endereço traz uma seção que não existe
- **THEN** a tela abre em Dados pessoais

#### Scenario: Trocar no meio do preenchimento
- **WHEN** a pessoa digita um nome novo sem salvar, abre outra seção e volta
- **THEN** o que ela digitou continua no campo

#### Scenario: Teclado
- **WHEN** o foco está na lista e a pessoa usa as setas, Home ou End
- **THEN** a seção e o foco vão para o item correspondente

### Requirement: Ligar e desligar o lembrete
A seção "Cartões" do Perfil SHALL ter a opção "Avisar por e-mail 3 dias antes de pagar a fatura", salva na conta assim que é mudada.

#### Scenario: Desligar
- **WHEN** a pessoa desliga a opção
- **THEN** nenhum lembrete novo é enviado, e a escolha vale em qualquer aparelho

### Requirement: Criar a primeira senha
Numa conta sem senha, as seções de senha, de troca de e-mail e de exclusão do Perfil SHALL mostrar "Criar senha" no lugar dos campos que pedem a senha atual. O botão SHALL enviar ao e-mail da conta o link de nova senha.

#### Scenario: Conta criada pelo Google
- **WHEN** a pessoa abre "Senha" no Perfil e clica em "Criar senha"
- **THEN** o link chega ao e-mail dela e, depois de criar a senha, ela entra com a senha ou com o Google

#### Scenario: Excluir sem ter senha
- **WHEN** a API recebe o pedido de exclusão de uma conta sem senha
- **THEN** ela recusa, e nada é apagado
