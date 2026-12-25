## ADDED Requirements

### Requirement: Abas elásticas
Ao trocar de aba no Resumo, o fundo escuro SHALL esticar até a aba escolhida e se encolher nela. A pessoa SHALL poder arrastar o fundo até outra aba. Com movimento reduzido, o fundo SHALL mudar de aba sem animação.

#### Scenario: Trocar de aba
- **WHEN** a pessoa está na "Visão geral" e clica em "Análise"
- **THEN** o fundo escuro estica até "Análise" e se encolhe no lugar

#### Scenario: Arrastar
- **WHEN** a pessoa arrasta o fundo escuro da "Visão geral" até "Transações" e solta
- **THEN** a aba "Transações" abre

### Requirement: Meta enchendo
Cada meta SHALL ter um tanque com líquido na altura do percentual guardado. Com os valores escondidos, o tanque MUST NOT aparecer.

#### Scenario: Meta pela metade
- **WHEN** a meta tem 50% guardado
- **THEN** o líquido ocupa metade do tanque

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos
- **THEN** a meta aparece sem o tanque

### Requirement: Brilho nos cartões
Na aba "Cartões" e em Gerenciar cartões, um reflexo SHALL passar pela imagem do cartão uma vez quando ela aparece na tela e de novo quando o mouse entra nela. Com movimento reduzido, o reflexo MUST NOT aparecer.

#### Scenario: Passar o mouse
- **WHEN** a pessoa põe o mouse sobre a imagem de um cartão
- **THEN** o reflexo atravessa a imagem uma vez
