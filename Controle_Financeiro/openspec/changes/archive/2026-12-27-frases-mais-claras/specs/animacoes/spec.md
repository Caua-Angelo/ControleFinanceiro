## MODIFIED Requirements

### Requirement: Botões que reagem ao mouse
Com o mouse em cima, os botões SHALL mudar de um jeito fácil de notar e igual em todas as telas: subir um pouco e ganhar sombra ou contorno. As abas do Resumo SHALL ganhar fundo. Ao clicar, o botão SHALL afundar. Um botão desligado MUST NOT reagir. Com movimento reduzido, o botão MUST NOT sair do lugar.

#### Scenario: Botão roxo
- **WHEN** a pessoa passa o mouse em "Entrar"
- **THEN** o botão sobe um pouco, escurece e ganha uma sombra roxa

#### Scenario: Botão de contorno
- **WHEN** a pessoa passa o mouse na seta do mês ou no olhinho
- **THEN** o botão sobe um pouco e o contorno fica roxo

#### Scenario: Botão desligado
- **WHEN** a pessoa passa o mouse em "Limpar filtros" sem nenhum filtro escolhido
- **THEN** nada muda
