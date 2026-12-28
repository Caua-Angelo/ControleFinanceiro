## MODIFIED Requirements

### Requirement: Sinal de que o site está abrindo
Enquanto o app carrega, a página SHALL mostrar o polvo sobre o fundo azul, e nunca uma tela branca. O desenho do polvo MUST ir dentro da página, sem depender de outro arquivo.

#### Scenario: Internet lenta
- **WHEN** a pessoa abre o site com 4G lento
- **THEN** o polvo aparece antes da tela, sem esperar o código do site terminar de baixar
