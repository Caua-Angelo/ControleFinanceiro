## ADDED Requirements

### Requirement: Tentáculos no login e na página não encontrada
O login e a página não encontrada SHALL mostrar tentáculos do polvo subindo do pé da tela. O desenho MUST NOT cobrir textos, campos ou botões, receber cliques nem ser lido por leitores de tela.

#### Scenario: Login no computador
- **WHEN** a pessoa abre o login numa tela larga
- **THEN** ela vê a frase "Todo o seu dinheiro, um mês de cada vez." e os tentáculos ao lado do formulário

#### Scenario: Login no celular
- **WHEN** a pessoa abre o login numa tela de 390px
- **THEN** o formulário aparece inteiro, com os tentáculos atrás dele e sem a frase

#### Scenario: Endereço que não existe
- **WHEN** a pessoa abre um endereço que não existe
- **THEN** ela vê "404", "Página não encontrada" e o botão "Ir para o início"
