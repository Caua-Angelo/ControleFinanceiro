## ADDED Requirements

### Requirement: Segurar para excluir a transação
Na lista de transações, o botão "Excluir" SHALL excluir só depois de ser segurado por 1,2 segundo, com o dedo, o mouse, Enter ou Espaço, enchendo de vermelho enquanto isso. Soltar antes MUST NOT excluir. Um toque rápido SHALL avisar que é preciso segurar. Acionado por leitor de tela, o botão SHALL pedir confirmação.

#### Scenario: Segurar até o fim
- **WHEN** a pessoa segura "Excluir" por 1,2 segundo
- **THEN** a transação é excluída, sem outra pergunta

#### Scenario: Soltar antes
- **WHEN** a pessoa toca em "Excluir" e solta logo
- **THEN** a transação continua na lista e aparece "Segure o botão para excluir."
