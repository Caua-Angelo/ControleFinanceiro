## ADDED Requirements

### Requirement: Botão da versão na Visão geral
A barra da aba "Visão geral" SHALL mostrar o botão "Versão", que abre `/versao`, só para a conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou se a consulta falhar, o botão MUST NOT aparecer, e nenhum aviso de erro é mostrado.

#### Scenario: Dono na Visão geral
- **WHEN** a conta do dono abre a Visão geral e clica em "Versão"
- **THEN** a página `/versao` é aberta

#### Scenario: Outra conta
- **WHEN** outra conta abre a Visão geral
- **THEN** o botão "Versão" não aparece

#### Scenario: Outras abas
- **WHEN** a conta do dono está na aba Transações ou Cartões
- **THEN** o botão "Versão" não aparece

### Requirement: Volta para a Visão geral
A página `/versao` SHALL mostrar o ícone do Octapod como um link que abre a Visão geral.

#### Scenario: Voltar pelo ícone
- **WHEN** o dono clica no ícone do Octapod em `/versao`
- **THEN** a Visão geral é aberta
