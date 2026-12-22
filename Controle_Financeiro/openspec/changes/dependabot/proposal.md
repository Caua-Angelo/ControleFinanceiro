# Proposal

## Why

O projeto tem hoje 3 pacotes com vulnerabilidade conhecida no back-end e 21 no front-end, e nada avisa quando surge uma falha nova. O Cauã quer começar a segurança do site pelos itens mais fáceis, e este é o primeiro que depende de código.

## What Changes

- Novo arquivo `.github/dependabot.yml`, na raiz do repositório, cobrindo NuGet, npm e GitHub Actions.
- Uma verificação por semana, com as atualizações menores agrupadas para não encher o repositório de pull requests.
- Correções de vulnerabilidade agrupadas por ecossistema, separadas das atualizações de rotina.
- Teste automatizado que falha se um projeto novo ficar fora da cobertura.
- Passo a passo para o Cauã ligar os alertas nas configurações do GitHub, porque o arquivo não liga essa parte.

Nenhum pacote é atualizado nesta change. Isso fica para a change de pacotes.

## Capabilities

### New Capabilities

- `atualizacao-dependencias`: como o projeto descobre e recebe atualizações e correções das dependências.

### Modified Capabilities

Nenhuma.

## Impact

- **Repositório**: `.github/dependabot.yml` (novo).
- **Testes**: `Back-End/ControleFinanceiro.Test` ganha um teste e o pacote `YamlDotNet`, só no projeto de testes.
- **API, site e banco**: sem mudança.
- **GitHub**: depois do merge no `main`, o Dependabot passa a abrir pull requests, que rodam os dois workflows de CI atuais.
