## MODIFIED Requirements

### Requirement: Abas elásticas
Ao trocar de aba no Resumo, o fundo escuro SHALL esticar até a aba escolhida e se encolher nela. A pessoa SHALL poder arrastar o fundo até outra aba. Com movimento reduzido, o fundo SHALL mudar de aba sem animação. Os cantos do fundo SHALL ser arredondados em qualquer aba e em qualquer escala de tela.

#### Scenario: Trocar de aba
- **WHEN** a pessoa está na "Visão geral" e clica em "Análise"
- **THEN** o fundo escuro estica até "Análise" e se encolhe no lugar

#### Scenario: Arrastar
- **WHEN** a pessoa arrasta o fundo escuro da "Visão geral" até "Transações" e solta
- **THEN** a aba "Transações" abre

#### Scenario: Tela comum de computador
- **WHEN** a pessoa abre a aba "Transações" numa tela com escala de 100% ou 125%
- **THEN** o fundo da aba tem os quatro cantos arredondados
