# formularios Specification

## Purpose

TBD - created by archiving change janelas-e-formularios. Update Purpose after archive.

## Requirements

### Requirement: Fechar as janelas do mesmo jeito
Toda janela do site SHALL fechar pelo X, por Esc e por clique fora dela. Enquanto está aberta, o Tab MUST NOT sair dela e a página atrás MUST NOT rolar. Ao fechar, o foco SHALL voltar para quem a abriu. Enquanto algo é salvo ou excluído, ela MUST NOT fechar. A janela "Confirme seu e-mail" é a exceção e continua sem fechar.

#### Scenario: Janela de cartão
- **WHEN** a pessoa abre "Novo cartão" e aperta Esc sem digitar nada
- **THEN** a janela fecha e o foco volta para "+ Novo cartão"

#### Scenario: Tab no último botão
- **WHEN** o foco está no último botão da janela e a pessoa aperta Tab
- **THEN** o foco vai para o primeiro item da própria janela

#### Scenario: Janela em cima de outra
- **WHEN** a confirmação de excluir está aberta sobre a edição de uma meta e a pessoa aperta Esc
- **THEN** só a confirmação fecha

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

### Requirement: Valor em reais formatado ao digitar
Os campos em reais de transação, compra parcelada, recorrência, meta e limite de gasto SHALL se formatar enquanto a pessoa digita, com os dois últimos algarismos nos centavos. Um valor colado com vírgula ou ponto SHALL ser lido como está escrito. No celular, SHALL abrir o teclado numérico.

#### Scenario: Digitar
- **WHEN** a pessoa digita 1, 2, 3, 4, 5, 6 e 7
- **THEN** o campo mostra "R$ 12.345,67"

#### Scenario: Apagar
- **WHEN** o campo mostra "R$ 123,45" e a pessoa apaga um algarismo
- **THEN** ele mostra "R$ 12,34"

#### Scenario: Colar
- **WHEN** a pessoa cola "1.200,50"
- **THEN** o campo mostra "R$ 1.200,50"

### Requirement: Botões das janelas na mesma ordem
Toda janela de cadastro ou edição SHALL ter, embaixo e à direita, "Cancelar" e depois o botão principal. No celular estreito, em que não cabem lado a lado, o principal SHALL ficar em cima. "Cancelar" SHALL fechar como o X, menos na "Nova transação", em que limpa o que foi digitado.

#### Scenario: Editar transação
- **WHEN** a pessoa abre a edição de uma transação
- **THEN** "Cancelar" está à esquerda do botão de salvar, como na edição de um cartão

#### Scenario: Nova meta
- **WHEN** a pessoa abre "Nova meta"
- **THEN** a janela tem "Cancelar" e o botão de salvar

### Requirement: Janelas com a mesma aparência
Toda janela SHALL ter o mesmo fundo com desfoque, os mesmos cantos, o título no mesmo tamanho e o mesmo ícone de fechar. Perguntas de confirmação SHALL ter o título menor e MUST NOT ter o X, porque já têm o botão de desistir.

#### Scenario: Janela do cartão
- **WHEN** a pessoa abre "Editar cartão" e depois "Editar meta"
- **THEN** o fundo, os cantos, o título e o X são iguais
