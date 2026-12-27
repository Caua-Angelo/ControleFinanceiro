# primeiros-passos Specification

## Purpose

Mostrar a quem acabou de criar a conta por onde começar.

## Requirements

### Requirement: Primeiros passos na conta sem lançamentos
A Visão geral de uma conta sem nenhuma transação nem compra parcelada SHALL mostrar um card com quatro passos: cadastrar um cartão, importar um extrato, lançar a primeira transação e definir limites. Cada passo SHALL abrir a tela ou a janela dele, e um passo já feito SHALL aparecer marcado. O card MUST NOT aparecer enquanto os dados carregam nem quando alguma busca falhou.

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
