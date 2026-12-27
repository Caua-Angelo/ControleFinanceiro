## ADDED Requirements

### Requirement: Aviso de login terminado
Quando o login deixa de valer durante o uso, a tela de entrar SHALL mostrar "Seu login terminou. Entre de novo para continuar.". Depois de entrar, o site SHALL abrir a tela em que a pessoa estava. Sair pelo botão "Sair" MUST NOT mostrar o aviso nem guardar a tela.

#### Scenario: Prazo terminou na aba Cartões
- **WHEN** o login termina com a pessoa na aba Cartões, e ela entra de novo
- **THEN** a tela de entrar explica o motivo e o site volta para a aba Cartões

#### Scenario: Link aberto sem login
- **WHEN** a pessoa abre o endereço do Imposto de renda sem estar logada e entra
- **THEN** o site abre o Imposto de renda, sem o aviso de login terminado

#### Scenario: Endereço de fora
- **WHEN** o caminho guardado não é uma tela do Octapod
- **THEN** ele é ignorado, e o site abre a aba Transações, como hoje
