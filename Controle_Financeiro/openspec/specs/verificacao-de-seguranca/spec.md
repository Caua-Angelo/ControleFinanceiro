# verificacao-de-seguranca Specification

## Purpose

Achar falhas de segurança no código cedo e receber avisos de falha sem expor ninguém.

## Requirements

### Requirement: Busca de falhas no código
O repositório SHALL analisar o C#, o TypeScript e os workflows com o CodeQL em todo pull request para a `main` e uma vez por semana.

#### Scenario: Falha em um pull request
- **WHEN** um PR traz código que o CodeQL considera inseguro
- **THEN** o aviso aparece no PR

### Requirement: Aviso de falha em particular
O repositório SHALL ter um `SECURITY.md` que explica como avisar de uma falha sem abrir uma issue pública.

#### Scenario: Pessoa encontra uma falha
- **WHEN** alguém abre a aba de segurança do repositório
- **THEN** encontra o caminho para avisar em particular
