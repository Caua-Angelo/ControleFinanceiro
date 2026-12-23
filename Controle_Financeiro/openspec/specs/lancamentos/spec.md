# lancamentos Specification

## Purpose

Definir quais textos são aceitos na descrição de transações e categorias, para nomes comuns, como "Tesouro IPCA+", poderem ser usados.

## Requirements

### Requirement: Sinal de mais na descrição
A API SHALL aceitar o caractere "+" na descrição da transação e no nome da categoria, ao criar e ao editar. Os outros caracteres recusados antes MUST continuar recusados.

#### Scenario: Investimento com "+" no nome
- **WHEN** a pessoa cadastra um investimento com a descrição "Tesouro IPCA+ 2035"
- **THEN** a transação é salva e aparece com a descrição "Tesouro IPCA+ 2035"

#### Scenario: Categoria com "+" no nome
- **WHEN** a pessoa cria a categoria "Tesouro IPCA+"
- **THEN** a categoria é salva com esse nome

#### Scenario: Caractere ainda recusado
- **WHEN** a pessoa cadastra uma transação com a descrição "Mercado!"
- **THEN** a API recusa com "A descrição contém caracteres inválidos."
