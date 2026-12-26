## MODIFIED Requirements

### Requirement: Política de conteúdo do site
O site publicado SHALL aceitar apenas scripts do próprio endereço e o script do tema, que vai dentro da página e é liberado pelo seu hash. O site SHALL enviar dados apenas para o próprio site, a API configurada e a API do GitHub.

#### Scenario: Script injetado
- **WHEN** um script escrito direto na página, diferente do script do tema, tenta rodar
- **THEN** o navegador bloqueia

#### Scenario: Script do tema
- **WHEN** a página abre
- **THEN** o script do tema roda, porque o hash é o dele

#### Scenario: Envio de dados para fora
- **WHEN** um código na página tenta mandar o login salvo para outro endereço
- **THEN** o navegador bloqueia
