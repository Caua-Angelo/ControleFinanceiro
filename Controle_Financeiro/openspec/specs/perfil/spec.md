# perfil Specification

## Purpose

Definir como a pessoa vê e altera os dados da própria conta, inclusive o e-mail, sem risco de perder o acesso.

## Requirements

### Requirement: Alterar os dados pessoais
A tela "Perfil" SHALL mostrar o nome, a data de nascimento e o e-mail da conta logada, e SHALL permitir alterar o nome e a data de nascimento. A alteração MUST ser gravada no banco e MUST seguir as mesmas regras do cadastro.

#### Scenario: Trocar o nome
- **WHEN** a pessoa muda o nome e clica em "Salvar"
- **THEN** o app avisa que salvou, e o nome novo continua lá depois de recarregar a página

#### Scenario: Nome inválido
- **WHEN** a pessoa tenta salvar um nome com menos de 3 letras
- **THEN** nada é gravado e o app mostra o motivo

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
A tela "Perfil" SHALL ter a opção "Mostrar a próxima fatura depois do vencimento", desligada até a pessoa ligar. A mudança SHALL ser gravada na conta na hora e MUST NOT afetar outras contas.

#### Scenario: Outro aparelho
- **WHEN** a pessoa liga a opção no computador e abre o site no celular com a mesma conta
- **THEN** a opção aparece ligada e vale nos dois

#### Scenario: Falha ao gravar
- **WHEN** a API não grava a mudança
- **THEN** a opção volta ao estado anterior e o app avisa que não salvou

#### Scenario: Pedido sem o valor
- **WHEN** a API recebe um pedido que não diz se a opção fica ligada
- **THEN** ela responde 400 e a opção não muda
