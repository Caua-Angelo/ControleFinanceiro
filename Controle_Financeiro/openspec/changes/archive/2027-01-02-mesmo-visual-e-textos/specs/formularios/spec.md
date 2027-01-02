# formularios

## ADDED Requirements

### Requirement: Janelas com a mesma aparência
Toda janela SHALL ter o mesmo fundo com desfoque, os mesmos cantos, o título no mesmo tamanho e o mesmo ícone de fechar. Perguntas de confirmação SHALL ter o título menor e MUST NOT ter o X, porque já têm o botão de desistir.

#### Scenario: Janela do cartão
- **WHEN** a pessoa abre "Editar cartão" e depois "Editar meta"
- **THEN** o fundo, os cantos, o título e o X são iguais
