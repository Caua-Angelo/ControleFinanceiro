## ADDED Requirements

### Requirement: Uso por teclado e leitor de tela
Nas telas logadas, o primeiro Tab SHALL chegar em "Pular para o conteúdo". Toda tela SHALL ter um título principal. Todo campo SHALL ter um nome para o leitor de tela, e o nome de um botão MUST conter o texto que aparece nele. Botões e links pequenos SHALL ter pelo menos 24px de altura.

#### Scenario: Pular o menu
- **WHEN** a pessoa aperta Tab ao abrir uma tela logada e depois Enter
- **THEN** o foco vai para o conteúdo, sem passar pelo menu

#### Scenario: Dia do calendário
- **WHEN** o leitor de tela chega num dia do calendário
- **THEN** ele lê a data, a quantidade de lançamentos e os lançamentos que aparecem no dia

#### Scenario: Extrato da fatura
- **WHEN** a pessoa usa o Tab na aba Cartões do computador
- **THEN** a lista de compras recebe o foco e rola com as setas
