## REMOVED Requirements

### Requirement: Botão da versão na Visão geral
**Reason**: o botão passou para a barra de cima, visível em todas as telas logadas.
**Migration**: usar "Versão" ao lado de "Perfil".

## ADDED Requirements

### Requirement: Botão da versão na barra de cima
A barra de cima SHALL mostrar "Versão" à esquerda de "Perfil" em todas as telas logadas que têm a barra, e o menu do celular SHALL mostrá-lo acima de "Perfil". Ele abre `/versao` e só aparece para a conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou se a consulta falhar, "Versão" MUST NOT aparecer, e nenhum aviso de erro é mostrado.

#### Scenario: Dono no computador
- **WHEN** a conta do dono abre o Resumo, Cartões ou Perfil e clica em "Versão" na barra de cima
- **THEN** a página `/versao` é aberta

#### Scenario: Dono no celular
- **WHEN** a conta do dono abre o menu ☰
- **THEN** aparecem "Versão", "Perfil" e "Sair", nessa ordem

#### Scenario: Outra conta
- **WHEN** outra conta abre qualquer tela logada
- **THEN** "Versão" não aparece na barra nem no menu do celular

#### Scenario: Barra da Visão geral
- **WHEN** a conta do dono abre a Visão geral
- **THEN** "Versão" não aparece entre os filtros
