# privacidade

## MODIFIED Requirements

### Requirement: Página de política de privacidade
O site SHALL ter a página `/privacidade`, aberta sem login, em português simples. Ela SHALL dizer quais dados são guardados e para quê, quais empresas participam, o que fica no navegador, por quanto tempo as cópias de segurança existem, como excluir a conta e qual é o contato, com a data da última atualização. Para quem entrou, a página SHALL ter o menu e o rodapé das outras telas. Sem login, SHALL ter o mesmo cabeçalho da página de contato.

#### Scenario: Antes de criar a conta
- **WHEN** a pessoa está no cadastro e clica em "Política de privacidade"
- **THEN** a página abre sem pedir login, com "Entrar" e "Criar conta" no topo

#### Scenario: Com a conta aberta
- **WHEN** a pessoa clica no link do rodapé
- **THEN** a página abre com o menu do site, e a sessão continua aberta
