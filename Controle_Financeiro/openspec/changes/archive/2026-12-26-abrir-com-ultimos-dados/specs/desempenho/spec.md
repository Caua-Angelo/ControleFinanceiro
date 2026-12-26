## ADDED Requirements

### Requirement: Abertura com os últimos dados
O Resumo SHALL mostrar na hora os dados da última visita neste navegador e SHALL atualizá-los quando a API responder. A tela MUST avisar enquanto os dados não estiverem atualizados.

#### Scenario: Abrir de novo
- **GIVEN** a pessoa já abriu o Resumo neste navegador e continua com a conta aberta
- **WHEN** ela abre o site
- **THEN** os números aparecem sem esperar a API, com o aviso "Atualizando..."
- **AND** quando a API responde, a tela mostra os dados novos e o aviso some

#### Scenario: Voltar ao Resumo
- **WHEN** a pessoa volta de outra tela para o Resumo
- **THEN** os números aparecem na hora

#### Scenario: API fora do ar
- **WHEN** a atualização falha
- **THEN** os últimos dados continuam na tela, com o dia e a hora deles

#### Scenario: Primeira visita
- **GIVEN** não há dados guardados neste navegador
- **WHEN** a pessoa abre o Resumo
- **THEN** a tela mostra "Carregando..." até a API responder

#### Scenario: Exportar e definir limites
- **WHEN** a API ainda não respondeu
- **THEN** os botões de exportar e de definir limites aparecem desligados

### Requirement: Dados guardados só enquanto a conta está aberta
Os dados guardados no navegador MUST ser apagados quando a pessoa sai, quando o login vence e quando a senha é redefinida neste navegador. Eles MUST NOT aparecer para outra conta.

#### Scenario: Sair
- **WHEN** a pessoa sai da conta
- **THEN** nenhum lançamento dela continua guardado no navegador

#### Scenario: Outra conta no mesmo navegador
- **GIVEN** há dados guardados de uma conta
- **WHEN** outra conta entra
- **THEN** ela não vê nenhum dado da anterior, nem por um instante
