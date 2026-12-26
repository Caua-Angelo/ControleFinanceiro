## ADDED Requirements

### Requirement: README em dia
Uma mudança que altera algo descrito no `README.md` SHALL atualizá-lo no mesmo pull request. As versões principais escritas nele MUST ser as do código, e ele MUST NOT listar as rotas da API.

#### Scenario: Versão principal atualizada
- **WHEN** um PR passa o React para uma versão principal nova e não muda o README
- **THEN** um teste automatizado falha

### Requirement: README sem dados confidenciais
O `README.md` MUST NOT conter senhas, chaves, dados reais ou endereços internos de produção, nem dizer qual conta é a dona do site.

#### Scenario: Configuração nova
- **WHEN** um PR documenta uma variável de ambiente secreta
- **THEN** o README mostra só o nome dela, sem o valor
