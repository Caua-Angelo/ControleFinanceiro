## MODIFIED Requirements

### Requirement: Alterar os dados pessoais
A tela "Perfil" SHALL mostrar o nome, a data de nascimento e o e-mail da conta logada, e SHALL permitir alterar o nome e a data de nascimento. A data de nascimento SHALL ser opcional e, quando informada, MUST NOT ser futura. A alteração MUST ser gravada no banco, e o nome MUST seguir as mesmas regras do cadastro.

#### Scenario: Trocar o nome
- **WHEN** a pessoa muda o nome e clica em "Salvar"
- **THEN** o app avisa que salvou, e o nome novo continua lá depois de recarregar a página

#### Scenario: Nome inválido
- **WHEN** a pessoa tenta salvar um nome com menos de 3 letras
- **THEN** nada é gravado e o app mostra o motivo

#### Scenario: Apagar a data de nascimento
- **WHEN** a pessoa limpa a data de nascimento e salva
- **THEN** a conta fica sem a data
