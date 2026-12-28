## ADDED Requirements

### Requirement: Visão geral depois de entrar
Depois do login ou do cadastro, o site SHALL abrir a Visão geral, a não ser que haja uma tela guardada para voltar. Quem já entrou e abre `/login` ou `/register` SHALL ir para a Visão geral.

#### Scenario: Conta nova
- **WHEN** a pessoa cria a conta e confirma o e-mail
- **THEN** ela vê a Visão geral com o guia "Primeiros passos"

#### Scenario: Já conectada
- **WHEN** uma pessoa conectada abre `/login`
- **THEN** a Visão geral abre, sem pedir a senha

## MODIFIED Requirements

### Requirement: Aviso de login terminado
Quando o login deixa de valer durante o uso, a tela de entrar SHALL mostrar "Por segurança, seu acesso expirou. Entre de novo para continuar.". Depois de entrar, o site SHALL abrir a tela em que a pessoa estava. Sair pelo botão "Sair" MUST NOT mostrar o aviso nem guardar a tela.

#### Scenario: Prazo terminou na aba Cartões
- **WHEN** o login termina com a pessoa na aba Cartões, e ela entra de novo
- **THEN** a tela de entrar explica o motivo e o site volta para a aba Cartões

#### Scenario: Link aberto sem login
- **WHEN** a pessoa abre o endereço do Imposto de renda sem estar logada e entra
- **THEN** o site abre o Imposto de renda, sem o aviso de login terminado

#### Scenario: Endereço de fora
- **WHEN** o caminho guardado não é uma tela do Octapod
- **THEN** ele é ignorado, e o site abre a Visão geral
