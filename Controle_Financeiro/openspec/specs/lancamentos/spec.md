# lancamentos Specification

## Purpose

Definir quais textos são aceitos na descrição de transações, para nomes comuns, como "Tesouro IPCA+", poderem ser usados.

## Requirements

### Requirement: Sinal de mais na descrição da transação
A API SHALL aceitar o caractere "+" na descrição da transação, ao criar e ao editar. Os outros caracteres recusados antes MUST continuar recusados.

#### Scenario: Investimento com "+" no nome
- **WHEN** a pessoa cadastra um investimento com a descrição "Tesouro IPCA+ 2035"
- **THEN** a transação é salva e aparece com a descrição "Tesouro IPCA+ 2035"

#### Scenario: Caractere ainda recusado
- **WHEN** a pessoa cadastra uma transação com a descrição "Mercado!"
- **THEN** a API recusa com "A descrição contém caracteres inválidos."

### Requirement: Categoria na edição da compra parcelada
A tela de editar compra parcelada SHALL mostrar o campo Categoria, preenchido com a categoria atual da compra e só com categorias de despesa. O sistema MUST recusar salvar a compra sem uma categoria escolhida.

#### Scenario: Trocar a categoria
- **WHEN** o usuário abre a edição de uma compra parcelada sem parcelas pagas, escolhe outra categoria e salva
- **THEN** a compra fica com a categoria nova, e os outros dados continuam iguais

#### Scenario: Só categorias de despesa
- **WHEN** o usuário abre o campo Categoria na edição de uma compra parcelada
- **THEN** a categoria atual aparece escolhida e as categorias de receita e de investimento não aparecem

#### Scenario: Sem categoria
- **WHEN** o usuário deixa a categoria em "Selecione" e salva
- **THEN** o app avisa que falta a categoria e não salva
