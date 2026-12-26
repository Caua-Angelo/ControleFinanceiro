# desempenho Specification

## ADDED Requirements

### Requirement: Respostas recentes reaproveitadas
Ao trocar de tela, o site SHALL reaproveitar as respostas da API com menos de 1 minuto, sem consultar de novo. Qualquer gravação MUST descartar as respostas guardadas. Elas MUST ficar só na memória da página e MUST ser descartadas ao sair.

#### Scenario: Ir e voltar entre telas
- **GIVEN** o Resumo recebeu os dados há menos de 1 minuto
- **WHEN** a pessoa abre Gerenciar cartões e volta ao Resumo
- **THEN** os números aparecem na hora e nenhuma consulta é feita

#### Scenario: Depois de uma mudança
- **WHEN** a pessoa cria, edita, exclui ou paga algo
- **THEN** a próxima tela busca os dados de novo

#### Scenario: Resposta com mais de 1 minuto
- **WHEN** a pessoa troca de tela mais de 1 minuto depois da última resposta
- **THEN** o site busca os dados de novo

#### Scenario: Importar extrato
- **WHEN** a pessoa abre a importação de extrato
- **THEN** o site busca os lançamentos de novo, para reconhecer os repetidos

#### Scenario: E-mail confirmado em outro aparelho
- **WHEN** a pessoa confirma o e-mail pelo celular e clica em "Já confirmei" no computador
- **THEN** o site confere com a API na hora

#### Scenario: Depois de uma falha
- **GIVEN** uma consulta falhou
- **WHEN** a pessoa troca de tela
- **THEN** o site tenta essa consulta de novo

### Requirement: Aviso de atualização visível
O aviso "Atualizando..." SHALL aparecer em uma etiqueta destacada no alto da tela, com um ícone girando, por pelo menos 1 segundo. Ele MUST NOT empurrar o conteúdo nem cobrir botões, e o ícone MUST ficar parado para quem prefere menos movimento.

#### Scenario: API responde rápido
- **WHEN** a API responde em menos de 1 segundo
- **THEN** os números mudam na hora e o aviso completa 1 segundo na tela

#### Scenario: Menos movimento
- **GIVEN** a pessoa pediu menos movimento no aparelho
- **WHEN** o aviso aparece
- **THEN** o ícone fica parado

## MODIFIED Requirements

### Requirement: Aba Transações sem espera
Com os dados da página já carregados, a aba Transações SHALL mostrar a lista na hora. Se os lançamentos tiverem chegado há mais de 1 minuto, ela SHALL buscá-los de novo ao ser aberta, sem esconder a lista.

#### Scenario: Abrir a aba pela Visão geral
- **GIVEN** a Visão geral já mostrou os dados
- **WHEN** a pessoa abre a aba Transações
- **THEN** a lista aparece sem "Carregando..."

#### Scenario: Lançamento feito em outro aparelho
- **GIVEN** o site está aberto no computador há mais de 1 minuto e a pessoa lançou um gasto pelo celular
- **WHEN** ela abre a aba Transações no computador
- **THEN** a lista aparece e, logo depois, ganha o gasto novo

#### Scenario: Falha ao atualizar
- **WHEN** a busca feita ao abrir a aba falha
- **THEN** a lista que já estava na página continua na tela
- **AND** a pessoa vê o aviso de erro
