## ADDED Requirements

### Requirement: Ícone nos gastos por categoria
Cada categoria do card "Gastos por categoria" SHALL mostrar à esquerda o ícone dela, com o mesmo desenho das outras telas. O ícone MUST NOT ser lido pelo leitor de tela, porque o nome da categoria já está escrito ao lado. Categoria sem desenho próprio SHALL mostrar os três pontinhos.

#### Scenario: Categoria com desenho
- **WHEN** o mês tem gasto em "Mercado"
- **THEN** a linha de "Mercado" mostra o carrinho, o mesmo da aba "Análise" e do extrato do cartão

#### Scenario: Categorias de "Ver mais"
- **WHEN** a pessoa clica em "Ver mais 4 categorias"
- **THEN** as categorias que aparecem também têm o ícone

#### Scenario: Categoria sem desenho
- **WHEN** a categoria não tem desenho próprio
- **THEN** a linha mostra os três pontinhos, com o nome, o valor e a %

### Requirement: Ícone na janela de gastos da categoria
A janela de gastos da categoria SHALL mostrar o ícone da categoria ao lado do título, com o mesmo desenho do card, tanto na Visão geral quanto na aba "Análise".

#### Scenario: Abrir uma categoria
- **WHEN** a pessoa clica em "Mercado" no card "Gastos por categoria"
- **THEN** a janela mostra o carrinho ao lado do título "Mercado"
