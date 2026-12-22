# atualizacao-dependencias Specification

## Purpose

Manter as dependências do projeto atualizadas e avisar cedo sobre vulnerabilidades conhecidas, sem aplicar mudanças sem revisão.

## Requirements

### Requirement: Cobertura das dependências
O repositório SHALL configurar a verificação automática para todos os projetos NuGet, todos os projetos npm e os workflows do GitHub Actions.

#### Scenario: Projetos atuais cobertos
- **WHEN** a configuração é comparada com os projetos do repositório
- **THEN** a solução do back-end, cada pasta com `package.json` e os workflows estão cobertos

#### Scenario: Projeto novo sem cobertura
- **WHEN** alguém adiciona um projeto npm ou NuGet fora das pastas configuradas
- **THEN** o teste automatizado falha e informa qual pasta ficou de fora

### Requirement: Atualizações semanais agrupadas
A verificação de rotina SHALL ocorrer uma vez por semana. As atualizações minor e patch de um mesmo ecossistema MUST ser agrupadas, e as major MUST ficar em pull requests separados.

#### Scenario: Várias atualizações pequenas
- **WHEN** a verificação semanal encontra várias atualizações minor e patch de um ecossistema
- **THEN** elas chegam juntas em um pull request

#### Scenario: Atualização major
- **WHEN** a verificação semanal encontra uma versão major nova
- **THEN** ela chega em um pull request próprio

### Requirement: Correções de segurança separadas da rotina
As correções de vulnerabilidade SHALL ficar em grupos próprios, separadas das atualizações de rotina.

#### Scenario: Vulnerabilidade com correção disponível
- **WHEN** o GitHub detecta uma vulnerabilidade com correção e as atualizações de segurança estão ligadas no repositório
- **THEN** a correção chega em um pull request de segurança, sem misturar atualizações de rotina

### Requirement: Revisão antes do merge
A configuração MUST NOT aplicar atualizações automaticamente no `main`.

#### Scenario: Pull request aberto pelo Dependabot
- **WHEN** o Dependabot abre um pull request
- **THEN** os testes do CI rodam e o merge depende de uma pessoa
