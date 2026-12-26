# protecoes-navegador

## MODIFIED Requirements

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
