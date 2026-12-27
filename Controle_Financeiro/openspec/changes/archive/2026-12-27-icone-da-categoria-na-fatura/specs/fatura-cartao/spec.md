## ADDED Requirements

### Requirement: Ícone da categoria em cada compra
No extrato do cartão, cada compra SHALL mostrar à esquerda o ícone da categoria dela, com o mesmo desenho da aba "Análise". O nome da categoria SHALL aparecer ao parar o mouse no ícone e SHALL ser lido pelo leitor de tela. Sem a categoria carregada, o ícone SHALL ser o de três pontinhos.

#### Scenario: Compra à vista
- **WHEN** a fatura tem uma compra à vista da categoria "Mercado"
- **THEN** a linha dela mostra o carrinho, com o nome "Mercado"

#### Scenario: Parcela
- **WHEN** a fatura tem uma parcela de uma compra da categoria "Casa e eletrônicos"
- **THEN** a linha dela mostra o ícone de "Casa e eletrônicos"

#### Scenario: Categorias não carregadas
- **WHEN** a lista de categorias não carregou
- **THEN** a compra aparece com os três pontinhos, e a descrição e o valor continuam visíveis
