## MODIFIED Requirements

### Requirement: Ações da compra no carnê
O carnê SHALL ter os botões "Editar compra" e "Excluir compra", com área de toque de pelo menos 40px. Com parcela paga, a edição SHALL permitir mudar só a descrição e a categoria, e SHALL explicar por que os outros campos estão travados. A API MUST recusar mudança de valor, parcelas, data ou cartão numa compra com parcela paga, e MUST NOT alterar as parcelas ao salvar a descrição ou a categoria.

#### Scenario: Compra com parcela paga
- **WHEN** a pessoa edita uma compra com 2 de 10 parcelas pagas e muda o nome e a categoria
- **THEN** a compra fica com o nome e a categoria novos, e as 2 parcelas continuam pagas

#### Scenario: Mudar o valor pela API
- **WHEN** a API recebe outro valor para uma compra com parcela paga
- **THEN** ela recusa e nada muda

#### Scenario: Compra sem parcela paga
- **WHEN** a compra não tem parcela paga
- **THEN** todos os campos podem ser alterados, como hoje
