# identidade-visual Specification

## MODIFIED Requirements

### Requirement: Menu da conta com as iniciais
O cabeçalho SHALL ter um botão redondo com as iniciais da pessoa, igual no computador e no celular, que abre o menu da conta: Perfil, Contato, Usuários e Versão (só para a conta do dono) e Sair. O menu SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo.

#### Scenario: Abrir o menu
- **WHEN** Ana Souza, que não é a dona do site, clica no botão "AS"
- **THEN** aparecem "Perfil", "Contato" e "Sair", e não aparecem "Usuários" nem "Versão"

#### Scenario: Nome ainda não carregou
- **WHEN** a consulta da conta não respondeu ou falhou
- **THEN** o botão mostra um desenho de pessoa e o menu funciona do mesmo jeito
