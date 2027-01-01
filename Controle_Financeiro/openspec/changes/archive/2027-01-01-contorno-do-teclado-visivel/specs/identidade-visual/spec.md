## ADDED Requirements

### Requirement: Contorno do teclado visível
Botão, link ou aba com contorno roxo de foco pelo teclado SHALL mostrar esse contorno com contraste de pelo menos 3:1 com o fundo em volta, nos modos claro e escuro e nas áreas de fundo escuro. A cor SHALL vir da paleta, sem transparência. O contorno MUST NOT aparecer no clique do mouse nem no toque.

#### Scenario: Filtros da Visão geral
- **WHEN** a pessoa chega ao filtro "Cartão" com a tecla Tab
- **THEN** um contorno lilás aparece em volta dele, com contraste de pelo menos 3:1 com o azul do fundo

#### Scenario: Botão num card claro
- **WHEN** a pessoa chega a "Definir limites" com a tecla Tab, no modo claro
- **THEN** o contorno aparece no roxo da marca

#### Scenario: Clique do mouse
- **WHEN** a pessoa clica no filtro "Receitas" com o mouse
- **THEN** o contorno não aparece
