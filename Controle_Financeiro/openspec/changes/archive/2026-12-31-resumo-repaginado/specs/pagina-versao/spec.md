## ADDED Requirements

### Requirement: Versão no menu da conta
O menu da conta, no cabeçalho, SHALL mostrar "Versão" entre "Perfil" e "Sair" em todas as telas logadas. Ele abre `/versao` e só aparece para a conta cujo e-mail está em `Admin:Email`. Para as outras contas, ou se a consulta falhar, "Versão" MUST NOT aparecer, e nenhum aviso de erro é mostrado.

#### Scenario: Dono
- **WHEN** a conta do dono abre o menu da conta e clica em "Versão"
- **THEN** a página `/versao` é aberta

#### Scenario: Outra conta
- **WHEN** outra conta abre o menu da conta
- **THEN** aparecem só "Perfil" e "Sair"

## REMOVED Requirements

### Requirement: Botão da versão na barra de cima
**Reason**: O topo foi redesenhado.
**Migration**: Substituído por "Versão no menu da conta".
