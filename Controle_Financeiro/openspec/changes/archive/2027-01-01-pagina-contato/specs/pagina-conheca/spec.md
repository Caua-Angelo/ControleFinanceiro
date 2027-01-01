# pagina-conheca Specification

## MODIFIED Requirements

### Requirement: Página de apresentação
O site SHALL ter a página `/conheca`, aberta sem login, com os assuntos Calendário, Fatura do cartão, Limites de gasto, Metas e Investimentos e um exemplo da tela do Octapod. O exemplo MUST dizer que os dados são inventados e MUST NOT consultar a API. A página SHALL ter os links "Entrar", "Criar conta", "Contato" e "Política de privacidade". Com a conta aberta, "Abrir o Octapod" SHALL aparecer no lugar de "Entrar" e "Criar conta".

#### Scenario: Pessoa sem conta
- **WHEN** alguém sem login abre `octapod.com.br/conheca`
- **THEN** a página abre sem pedir login, com "Entrar" e "Criar conta" no topo

#### Scenario: Conta aberta
- **WHEN** a pessoa com a conta aberta entra em `/conheca`
- **THEN** o topo mostra "Abrir o Octapod", que leva ao site, e a sessão continua aberta
