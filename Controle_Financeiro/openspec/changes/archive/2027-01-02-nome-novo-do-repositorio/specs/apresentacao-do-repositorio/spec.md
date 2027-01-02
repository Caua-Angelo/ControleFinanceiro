## ADDED Requirements

### Requirement: Nome atual do repositório no código
Todo endereço do repositório escrito no código, no `README.md` e no `SECURITY.md` SHALL usar o nome atual, `Caua-Angelo/Octapod`.

#### Scenario: Página Versão
- **WHEN** o dono abre a página Versão
- **THEN** os commits são consultados no endereço com o nome atual

#### Scenario: Nome antigo de volta
- **WHEN** um PR escreve o endereço com o nome antigo na página Versão ou no `SECURITY.md`
- **THEN** um teste automatizado falha
