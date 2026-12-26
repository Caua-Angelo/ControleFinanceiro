# regras-para-agentes Specification

## Purpose

Manter as regras do projeto escritas no repositório, para que qualquer IA as siga.

## Requirements

### Requirement: Regras no repositório
O repositório SHALL ter um `AGENTS.md` na raiz com as regras de proposta, pull request, testes, qualidade das telas, segurança e banco.

#### Scenario: Outra IA abre o projeto
- **WHEN** uma IA que lê `AGENTS.md` começa a trabalhar no repositório
- **THEN** ela encontra as regras sem depender das instruções de outra ferramenta

### Requirement: Regras iguais às cobradas no CI
As notas mínimas do Lighthouse escritas no `AGENTS.md` MUST ser as mesmas que o CI cobra, e os arquivos e pastas citados MUST existir.

#### Scenario: Nota mínima alterada só no CI
- **WHEN** um PR muda uma nota mínima e não atualiza o `AGENTS.md`
- **THEN** um teste automatizado falha

#### Scenario: Arquivo citado muda de lugar
- **WHEN** um PR move ou apaga um arquivo citado no `AGENTS.md`
- **THEN** um teste automatizado falha
