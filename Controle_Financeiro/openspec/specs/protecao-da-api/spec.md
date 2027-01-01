# protecao-da-api Specification

## Purpose

Limites gerais da API sobre o tamanho dos pedidos e sobre o que vai para o log.

## Requirements

### Requirement: Tamanho máximo dos pedidos
A API MUST NOT ler mais de 1 MB de conteúdo por pedido, com ou sem login, e SHALL responder 413 quando a rota precisar de um conteúdo maior. Uma importação com o máximo de 500 linhas SHALL caber nesse limite.

#### Scenario: Pedido grande demais
- **WHEN** alguém envia 2 MB para uma rota aberta, como a de entrar
- **THEN** a API responde 413 e continua atendendo os outros pedidos

#### Scenario: Importação no limite
- **WHEN** a pessoa importa 500 linhas com as maiores descrições permitidas
- **THEN** a importação é aceita

### Requirement: Conteúdo do pedido no log só quando há erro
A API SHALL ler o conteúdo do pedido para o log só quando o pedido termina em erro, e no máximo 16 KB. Acima disso, o log SHALL registrar só o tamanho. Senha, token e e-mail MUST continuar mascarados.

#### Scenario: Pedido sem erro
- **WHEN** um pedido termina bem
- **THEN** o conteúdo dele não é lido para o log

#### Scenario: Erro com conteúdo pequeno
- **WHEN** um pedido com senha errada é recusado
- **THEN** o log tem a rota e o conteúdo, com a senha e o e-mail mascarados
