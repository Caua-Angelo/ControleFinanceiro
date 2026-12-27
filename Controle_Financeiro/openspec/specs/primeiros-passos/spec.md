# primeiros-passos Specification

## Purpose

Mostrar a quem acabou de criar a conta por onde começar.

## Requirements

### Requirement: Primeiros passos na conta sem lançamentos
A Visão geral de uma conta sem nenhuma transação nem compra parcelada SHALL mostrar um card com quatro passos: cadastrar um cartão, importar um extrato, lançar a primeira transação e definir limites. Cada passo SHALL levar à tela ou à janela dele: no celular, ao tocar no passo; no computador, pelo botão da ação do passo escolhido. Um passo já feito SHALL aparecer marcado. O card MUST NOT aparecer enquanto os dados carregam nem quando alguma busca falhou.

#### Scenario: Conta nova
- **WHEN** a pessoa entra pela primeira vez, sem nenhum lançamento
- **THEN** a Visão geral mostra os quatro passos no lugar de "Não há lançamentos para os filtros selecionados."

#### Scenario: Cartão já cadastrado
- **WHEN** a conta tem um cartão e nenhum lançamento
- **THEN** o passo do cartão aparece marcado como feito

#### Scenario: Primeiro lançamento
- **WHEN** a pessoa cria a primeira transação
- **THEN** o card some

#### Scenario: Mês vazio de uma conta em uso
- **WHEN** a conta tem lançamentos, mas não no mês escolhido
- **THEN** o card não aparece

### Requirement: Dispensar os primeiros passos
O card dos primeiros passos SHALL ter o botão "Dispensar". Depois do clique, o card MUST NOT aparecer de novo para aquela conta naquele navegador, mesmo que ela continue sem lançamentos ou que a pessoa saia e entre de novo. Sem o clique, o card SHALL continuar aparecendo até o primeiro lançamento.

#### Scenario: Dispensar
- **WHEN** a pessoa clica em "Dispensar" numa conta sem lançamentos
- **THEN** o card some, e no lugar aparece "Não há lançamentos para os filtros selecionados."

#### Scenario: Voltar em outro dia
- **WHEN** a pessoa dispensou o card, saiu e entrou de novo em outro dia, ainda sem lançamentos
- **THEN** o card não aparece

#### Scenario: Outra conta no mesmo navegador
- **WHEN** outra conta sem lançamentos entra no navegador em que o card foi dispensado
- **THEN** o card aparece para ela

### Requirement: Exemplo do que cada passo preenche
No computador, o card SHALL mostrar ao lado dos passos um exemplo do Octapod, identificado como exemplo com dados inventados. O passo escolhido SHALL acender a parte que ele preenche: a fatura, o calendário, o resumo do mês ou os limites. O primeiro passo que falta fazer SHALL começar escolhido, e o passo MUST NOT trocar sozinho. No celular o exemplo MUST NOT aparecer.

#### Scenario: Escolher um passo
- **WHEN** a pessoa escolhe "Defina limites de gasto" no computador
- **THEN** a parte dos limites acende no exemplo e o botão passa a ser "Definir limites"

#### Scenario: Cartão já cadastrado
- **WHEN** a conta já tem um cartão
- **THEN** o card começa com "Importe um extrato" escolhido

#### Scenario: Celular
- **WHEN** a pessoa abre o card numa tela de 390px
- **THEN** aparecem os quatro passos, sem o exemplo, e tocar em um deles já abre a tela dele
