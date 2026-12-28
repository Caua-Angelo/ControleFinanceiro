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
Ao fechar uma janela com algo alterado e não salvo, o site SHALL perguntar "Descartar o que você digitou?", com "Continuar editando" e "Descartar". A "Nova transação" MUST NOT perguntar, porque guarda o que foi digitado até a pessoa salvar ou sair da tela. Um extrato já aberto para conferir SHALL contar como alterado.

#### Scenario: Edição alterada
- **WHEN** a pessoa muda a descrição de uma transação e aperta Esc
- **THEN** o site pergunta, e "Continuar editando" volta para a janela com a mudança

#### Scenario: Nada alterado
- **WHEN** a pessoa abre a edição e fecha sem mudar nada
- **THEN** a janela fecha sem perguntar

### Requirement: Erro no próprio campo
Ao salvar com um campo faltando ou inválido, o site SHALL marcar cada campo com erro, escrever o motivo embaixo dele, também para o leitor de tela, e levar o foco ao primeiro. O erro SHALL sumir quando a pessoa corrige o campo. Vale para transação, compra parcelada, recorrência, meta, limite de gasto e cartão. Erros vindos da API continuam no aviso.

#### Scenario: Faltam dois campos
- **WHEN** a pessoa salva uma transação sem descrição e sem tipo
- **THEN** os dois campos ficam marcados, cada um com a sua mensagem, e o foco vai para a descrição

#### Scenario: Corrigir
- **WHEN** a pessoa escreve a descrição
- **THEN** a marca da descrição some e a do tipo continua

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
