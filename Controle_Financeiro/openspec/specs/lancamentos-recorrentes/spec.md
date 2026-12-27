# lancamentos-recorrentes Specification

## Purpose

Lançar sozinho, todo mês, o que se repete (salário, aluguel, assinaturas, aportes), sem repetir nem pular meses, e permitir editar, pausar, retomar e excluir essa repetição.

## Requirements

### Requirement: Cadastrar lançamento recorrente
O cadastro de transação SHALL oferecer "Repetir todo mês" para receita, despesa à vista ou no cartão, e investimento, com mês final opcional. A opção MUST NOT aparecer em compra parcelada. A primeira data pode ser futura ou de até 12 meses atrás.

#### Scenario: Salário a partir de hoje
- **WHEN** a pessoa cadastra em 05/01/2027 a receita "Salário" com data 05/01/2027 e "Repetir todo mês"
- **THEN** a transação de 05/01/2027 aparece na hora, e a próxima fica para 05/02/2027

#### Scenario: Começo no passado
- **WHEN** hoje é 23/12/2026 e a pessoa cadastra um aluguel recorrente com data 10/10/2026
- **THEN** são criadas as transações de 10/10, 10/11 e 10/12/2026

#### Scenario: Começo no futuro
- **WHEN** a pessoa cadastra uma recorrência com primeira data no mês que vem
- **THEN** nenhuma transação é criada até essa data

#### Scenario: Começo antigo demais
- **WHEN** a primeira data é de mais de 12 meses atrás
- **THEN** a API recusa e explica o limite de 12 meses

### Requirement: Lançar todo mês sem repetir nem pular
Ao listar as transações, a API SHALL criar antes todas as recorrentes vencidas da conta até o dia de hoje em Brasília, cada uma com a sua data. Cada recorrência MUST gerar no máximo uma transação por mês, mesmo com chamadas ao mesmo tempo. Uma falha na geração MUST NOT impedir a listagem.

#### Scenario: Dois meses sem abrir o app
- **WHEN** a pessoa abre o app depois de dois vencimentos
- **THEN** as duas transações aparecem, cada uma na data do seu vencimento

#### Scenario: Duas chamadas ao mesmo tempo
- **WHEN** duas listagens chegam juntas com uma recorrência vencida
- **THEN** só uma transação é criada, e as duas chamadas respondem normalmente

#### Scenario: Dia 31
- **WHEN** a recorrência é do dia 31
- **THEN** ela entra em 28/02/2027 e em 31/03/2027

#### Scenario: Noite da véspera
- **WHEN** são 22h do dia 4 em Brasília e a recorrência é do dia 5
- **THEN** a transação ainda não é criada

#### Scenario: Mês final
- **WHEN** o mês final é março de 2027
- **THEN** a última transação é a de março de 2027, e a recorrência aparece como encerrada

### Requirement: Mudar só o que vem pela frente
A pessoa SHALL poder editar (descrição, valor, categoria, cartão, dia e mês final), pausar, retomar e excluir uma recorrência. As transações já criadas MUST continuar iguais. Editar ou excluir uma transação criada MUST NOT mudar a recorrência nem recriar a transação.

#### Scenario: Aluguel aumentou
- **WHEN** a pessoa muda o valor da recorrência de R$ 1.800,00 para R$ 1.950,00
- **THEN** as transações antigas continuam com R$ 1.800,00 e a próxima entra com R$ 1.950,00

#### Scenario: Pausar e retomar
- **WHEN** a recorrência fica pausada em um vencimento e é retomada depois
- **THEN** o mês pausado não é criado, e ela volta a lançar no vencimento seguinte

#### Scenario: Excluir a recorrência
- **WHEN** a pessoa exclui uma recorrência com três transações criadas
- **THEN** as três continuam na lista e nenhuma nova é criada

#### Scenario: Excluir uma transação criada
- **WHEN** a pessoa exclui a transação de um mês
- **THEN** ela não volta, e o mês seguinte é lançado normalmente

### Requirement: Recorrências de cada conta
A API SHALL listar só as recorrências da própria conta, com no máximo 100 por conta. Alterar, pausar ou excluir a recorrência de outra conta MUST responder 403, e usar cartão ou categoria de outra conta MUST responder 409, sem gravar nada.

#### Scenario: Recorrência de outra conta
- **WHEN** uma conta tenta alterar a recorrência de outra
- **THEN** a API responde 403 e nada muda

#### Scenario: Limite por conta
- **WHEN** a conta já tem 100 recorrências e tenta criar outra
- **THEN** a API recusa e explica o limite

### Requirement: Cartão em uso
Um cartão usado por uma recorrência MUST NOT ser excluído, e a API SHALL explicar o motivo.

#### Scenario: Excluir cartão usado
- **WHEN** a pessoa tenta excluir o cartão de uma recorrência que ainda não lançou nada
- **THEN** a API recusa dizendo que há lançamentos recorrentes com ele

### Requirement: Valor da recorrência com ponto de milhar
Ao cadastrar ou editar um lançamento recorrente, o site SHALL ler o valor com as mesmas regras da transação.

#### Scenario: Editar para um valor com milhar
- **WHEN** a pessoa edita uma recorrência, digita "1.200" e salva
- **THEN** a recorrência fica com R$ 1.200,00 por mês
