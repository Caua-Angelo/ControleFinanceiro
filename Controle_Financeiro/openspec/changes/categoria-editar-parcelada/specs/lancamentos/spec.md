## ADDED Requirements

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
