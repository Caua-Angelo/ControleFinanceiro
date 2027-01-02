# formularios

## ADDED Requirements

### Requirement: Botões das janelas na mesma ordem
Toda janela de cadastro ou edição SHALL ter, embaixo e à direita, "Cancelar" e depois o botão principal. No celular estreito, em que não cabem lado a lado, o principal SHALL ficar em cima. "Cancelar" SHALL fechar como o X, menos na "Nova transação", em que limpa o que foi digitado.

#### Scenario: Editar transação
- **WHEN** a pessoa abre a edição de uma transação
- **THEN** "Cancelar" está à esquerda do botão de salvar, como na edição de um cartão

#### Scenario: Nova meta
- **WHEN** a pessoa abre "Nova meta"
- **THEN** a janela tem "Cancelar" e o botão de salvar

## MODIFIED Requirements

### Requirement: Perguntar antes de descartar
Ao fechar uma janela com algo alterado e não salvo, o site SHALL perguntar "Descartar o que você digitou?", com "Continuar editando" e "Descartar". A "Nova transação" MUST NOT perguntar, porque guarda o que foi digitado até a pessoa salvar ou sair da tela, a não ser no "Cancelar" dela, que descarta. Um extrato já aberto para conferir SHALL contar como alterado.

#### Scenario: Edição alterada
- **WHEN** a pessoa muda a descrição de uma transação e aperta Esc
- **THEN** o site pergunta, e "Continuar editando" volta para a janela com a mudança

#### Scenario: Nada alterado
- **WHEN** a pessoa abre a edição e fecha sem mudar nada
- **THEN** a janela fecha sem perguntar

#### Scenario: Cancelar a Nova transação
- **WHEN** a pessoa digita uma descrição em "Nova transação" e clica em "Cancelar"
- **THEN** o site pergunta e, com "Descartar", a janela fecha e abre vazia na próxima vez

### Requirement: Erro no próprio campo
Ao salvar com um campo faltando ou inválido, o site SHALL marcar cada campo com erro, escrever o motivo embaixo dele, também para o leitor de tela, e levar o foco ao primeiro. O erro SHALL sumir quando a pessoa corrige o campo. Vale para todo formulário do site, com ou sem login, e o balão do navegador MUST NOT aparecer.

#### Scenario: Faltam dois campos
- **WHEN** a pessoa salva uma transação sem descrição e sem tipo
- **THEN** os dois campos ficam marcados, cada um com a sua mensagem, e o foco vai para a descrição

#### Scenario: Corrigir
- **WHEN** a pessoa escreve a descrição
- **THEN** a marca da descrição some e a do tipo continua

#### Scenario: Contato sem e-mail e sem mensagem
- **WHEN** a pessoa envia o contato sem o e-mail e sem a mensagem
- **THEN** os dois campos ficam marcados, cada um com a sua mensagem, e o foco vai para o e-mail
