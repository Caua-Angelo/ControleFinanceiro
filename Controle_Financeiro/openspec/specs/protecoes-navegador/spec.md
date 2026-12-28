# protecoes-navegador Specification

## Purpose

Proteger o login salvo no navegador contra scripts injetados e outros sites, e impedir que a API mostre detalhes técnicos ao usuário.

## Requirements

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

### Requirement: Site fora de molduras
O site MUST NOT abrir dentro de outro site.

#### Scenario: Outro site tenta abrir o Octapod
- **WHEN** uma página de outro endereço carrega o Octapod em um iframe
- **THEN** o navegador não mostra o conteúdo

### Requirement: Cabeçalhos de proteção da API
Toda resposta da API SHALL trazer cabeçalhos que impedem abri-la como página, guardá-la em cache ou adivinhar seu tipo, inclusive nas respostas de erro.

#### Scenario: Resposta de erro
- **WHEN** a API recusa um pedido
- **THEN** a resposta traz os mesmos cabeçalhos das respostas normais

### Requirement: Sites que podem chamar a API
Em produção, a API SHALL liberar chamadas do navegador apenas para `https://octapod.com.br` e para o endereço antigo do site na Vercel. Endereços locais SHALL valer só fora da produção.

#### Scenario: Endereço novo
- **WHEN** uma página em `https://octapod.com.br` chama a API de produção
- **THEN** a API libera a origem

#### Scenario: Endereço antigo
- **WHEN** uma página em `https://controle-financeiro-theta-sooty.vercel.app` chama a API de produção
- **THEN** a API libera a origem

#### Scenario: Endereço parecido
- **WHEN** uma página em `http://octapod.com.br` ou em `https://octapod.com.br.outro-site.com` chama a API de produção
- **THEN** a API não libera a origem

#### Scenario: Endereço local em produção
- **WHEN** uma página em `http://localhost:5173` chama a API de produção
- **THEN** a API não libera a origem

### Requirement: Mensagens de erro sem detalhe técnico
A API SHALL mostrar ao usuário apenas mensagens escritas pelo próprio sistema. Para qualquer outro erro, ela SHALL responder "Algo deu errado do nosso lado. Tente de novo em alguns minutos." e guardar o detalhe no log.

#### Scenario: Regra do sistema
- **WHEN** um pedido desrespeita uma regra, como excluir um cartão com lançamentos recorrentes
- **THEN** a resposta traz a mensagem da regra

#### Scenario: Erro inesperado
- **WHEN** acontece um erro técnico
- **THEN** a resposta é 500 com "Algo deu errado do nosso lado. Tente de novo em alguns minutos.", e o detalhe aparece só no log

#### Scenario: JSON inválido
- **WHEN** o corpo do pedido não pode ser lido
- **THEN** a resposta é 400 sem nomes de classes internas
