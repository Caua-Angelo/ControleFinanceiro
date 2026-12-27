## ADDED Requirements

### Requirement: Voltar entre as abas
Trocar de aba no Resumo SHALL criar um passo no histórico do navegador, e o botão Voltar SHALL abrir a aba anterior.

#### Scenario: Voltar de Cartões
- **WHEN** a pessoa vai da Visão geral para Cartões e aperta Voltar
- **THEN** a Visão geral aparece, com o mesmo mês

### Requirement: Ordem e tamanho das listas
A aba Transações SHALL ordenar as transações e as compras parceladas pelas mais recentes, e SHALL oferecer também mais antigas, maior valor e menor valor. Cada lista SHALL mostrar 10 itens por página, com opção de 25 ou 50. As duas escolhas SHALL ficar guardadas no navegador, e trocá-las SHALL voltar para a primeira página.

#### Scenario: Maior valor
- **WHEN** a pessoa escolhe "Maior valor"
- **THEN** a transação mais cara do período aparece primeiro

#### Scenario: Mais itens
- **WHEN** a lista tem 30 transações e a pessoa escolhe 25 por página
- **THEN** aparecem 25, e a segunda página tem 5

### Requirement: Categoria e títulos na lista
Cada transação da lista SHALL mostrar a categoria. No computador, a lista SHALL ter o título de cada coluna.

#### Scenario: Lista no computador
- **WHEN** a pessoa abre a aba Transações no computador
- **THEN** aparecem os títulos das colunas, e "Supermercado" mostra "Alimentação" embaixo do nome

### Requirement: Filtro de categoria nas parceladas
O filtro de categoria da aba Transações SHALL valer também para as compras parceladas.

#### Scenario: Filtrar uma categoria
- **WHEN** há uma compra parcelada de Lazer e outra de Casa, e a pessoa filtra por Lazer
- **THEN** só a compra de Lazer aparece

### Requirement: Criar e editar pelo calendário
O dia escolhido no calendário SHALL ter o botão "+ Nova transação neste dia", que abre o cadastro com essa data. Clicar num lançamento do dia SHALL abrir a mesma janela de edição da aba Transações, também na lista do celular. Depois de salvar, a pessoa MUST continuar na Visão geral.

#### Scenario: Criar no dia 10
- **WHEN** a pessoa escolhe o dia 10 e clica em "+ Nova transação neste dia"
- **THEN** o cadastro abre com o dia 10 na data

#### Scenario: Editar pelo dia
- **WHEN** a pessoa clica em "Supermercado" na lista do dia, muda o valor e salva
- **THEN** o calendário e os totais mostram o valor novo

#### Scenario: Fatura
- **WHEN** o dia tem uma fatura para pagar
- **THEN** a linha da fatura não abre edição

## MODIFIED Requirements

### Requirement: Transação resumida no celular
No celular, cada transação da lista SHALL mostrar a descrição e o valor na mesma linha, e a data, a categoria, o tipo e o cartão na linha de baixo, com Editar e Excluir em seguida.

#### Scenario: Ver a lista no celular
- **WHEN** a pessoa abre a aba Transações numa tela de 390px
- **THEN** a transação "Supermercado" mostra o valor ao lado do nome e, embaixo, "20/12/2026 · Alimentação · Despesa · Nubank"

#### Scenario: Transação sem cartão
- **WHEN** a transação não foi paga com cartão
- **THEN** a linha de baixo mostra só a data, a categoria e o tipo
