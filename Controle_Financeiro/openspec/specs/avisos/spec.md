# avisos Specification

## Purpose

Mostrar os avisos rápidos do app (salvou, excluiu, deu erro) num lugar que não cubra o menu nem atrapalhe os cliques, no computador e no celular.

## Requirements

### Requirement: Avisos fora do menu
Os avisos de sucesso e de erro MUST NOT cobrir o menu do cabeçalho. No computador eles SHALL aparecer no canto inferior direito; no celular (menos de 640px), logo abaixo do cabeçalho. Eles MUST NOT bloquear cliques no que está atrás, menos no botão de um aviso que tenha um. Esse botão SHALL ser alcançável pelo teclado.

#### Scenario: Aviso no computador
- **WHEN** a pessoa salva uma transação numa tela de 1440px
- **THEN** o aviso aparece no canto inferior direito, e "Perfil" e "Sair" continuam visíveis

#### Scenario: Aviso no celular
- **WHEN** a pessoa salva uma transação numa tela de 390px
- **THEN** o aviso aparece abaixo do cabeçalho, e o botão do menu continua visível

#### Scenario: Clique através do aviso
- **WHEN** um aviso está na frente de um botão e a pessoa clica nesse ponto
- **THEN** o botão recebe o clique

#### Scenario: Aviso com botão
- **WHEN** aparece "Transação excluída" com "Desfazer"
- **THEN** só o botão recebe o clique, e o resto do aviso continua deixando o clique passar
