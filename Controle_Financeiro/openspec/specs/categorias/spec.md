# categorias Specification

## Purpose

Oferecer uma lista pronta de categorias, igual para todas as contas, para ninguém precisar criar uma antes de lançar.

## Requirements

### Requirement: Lista fixa de categorias
O app SHALL oferecer a todas as contas as mesmas categorias:

- **Despesa:** Assinaturas, Carro e moto, Casa e eletrônicos, Contas da casa, Cuidados pessoais, Educação, Empréstimos e dívidas, Família e filhos, Impostos e tarifas, Lazer, Mercado, Moradia, Pets, Presentes e doações, Restaurantes e delivery, Roupas e acessórios, Saúde, Transporte, Viagens e Outros.
- **Receita:** Benefícios, Freelance e extras, Reembolsos, Rendimentos, Salário, Vendas e Outras receitas.
- **Investimento:** Ações e fundos, Criptomoedas, Previdência, Renda fixa, Reserva de emergência e Outros investimentos.

#### Scenario: Conta nova
- **WHEN** uma pessoa acaba de criar a conta e abre "+ Nova transação"
- **THEN** ela já pode escolher uma das 20 categorias de despesa

#### Scenario: Tipo do lançamento
- **WHEN** a pessoa troca o tipo para Receita
- **THEN** aparecem só as 7 categorias de receita

### Requirement: Ordem das categorias
As categorias de cada tipo SHALL aparecer em ordem alfabética do português, com "Outros", "Outras receitas" ou "Outros investimentos" no fim.

#### Scenario: Lista de despesas
- **WHEN** a pessoa abre a lista de categorias de despesa
- **THEN** a primeira é "Assinaturas" e a última é "Outros"

### Requirement: Categorias sem alteração pelo usuário
O app MUST NOT permitir criar, alterar ou excluir categoria, na tela ou na API. O menu MUST NOT ter o item "Categorias", e o endereço antigo da tela SHALL levar ao Resumo.

#### Scenario: Tentativa pela API
- **WHEN** uma conta envia um pedido para criar, alterar ou excluir uma categoria
- **THEN** a API responde 405 e nada muda

#### Scenario: Endereço antigo
- **WHEN** a pessoa logada abre `/categoria`
- **THEN** o site mostra o Resumo

### Requirement: Passagem das categorias antigas
Transações, compras parceladas, recorrentes e limites que usam uma categoria antiga SHALL passar para uma categoria fixa da mesma finalidade: a de nome igual, sem diferenciar maiúsculas e acentos; senão, a definida na tabela aprovada; senão, a "Outros" daquela finalidade. Valor, data, descrição e tipo MUST continuar iguais. O nome da categoria anterior de cada item SHALL ficar guardado no banco.

#### Scenario: Nome igual com outra grafia
- **WHEN** uma conta tem lançamentos na categoria própria "saude"
- **THEN** eles passam para "Saúde"

#### Scenario: Sem equivalente
- **WHEN** uma categoria de despesa não tem nome igual nem está na tabela aprovada
- **THEN** os itens dela passam para "Outros", e o nome antigo fica guardado

#### Scenario: Dois limites na mesma categoria
- **WHEN** uma conta tem limites de R$ 300,00 e R$ 200,00 em duas categorias que passam para "Lazer"
- **THEN** "Lazer" fica com o limite de R$ 500,00

#### Scenario: Totais iguais
- **WHEN** a passagem termina
- **THEN** os totais de receitas, despesas e investimentos de cada mês são os mesmos de antes

### Requirement: Mesmo ícone em todas as telas
Toda tela que mostrar o ícone de uma categoria SHALL usar o mesmo desenho para a mesma categoria.

#### Scenario: Análise e extrato do cartão
- **WHEN** a pessoa vê "Restaurantes e delivery" na aba "Análise" e no extrato da aba "Cartões"
- **THEN** o desenho é o mesmo nas duas
