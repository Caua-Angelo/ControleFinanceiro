# Regras do projeto para agentes de IA

## Why

O repositório não tem `AGENTS.md` nem `CLAUDE.md`. Só a exigência de proposta em português e a de teste estão escritas nele, na configuração do OpenSpec. As outras regras, como entrar na `main` só por pull request e passar no WAVE, ficam nas instruções do projeto no Claude, e outra IA aberta no repositório não as leria.

Há também uma contradição: a constituição do Spec Kit manda usar o Spec Kit, mas o projeto usa o OpenSpec desde 20/12/2026.

## What Changes

- **Um arquivo `AGENTS.md` na raiz**, curto, com as regras de proposta, pull request, testes, qualidade das telas, segurança e banco.
- **OpenSpec como único caminho para propostas novas.** Os princípios da constituição continuam valendo.
- **Um teste no site** que falha se as notas do `AGENTS.md` ficarem diferentes das cobradas no CI, ou se ele citar um arquivo que não existe mais.

Não entra um `CLAUDE.md`: o Claude Code lê o `AGENTS.md` desde a versão 2.1.277, mas o ignora se houver um `CLAUDE.md`.

## Capabilities

### New Capabilities

- `regras-para-agentes`: as regras do projeto escritas no repositório, para qualquer IA.

### Modified Capabilities

Nenhuma.

## Impact

- **Repositório:** `AGENTS.md` (novo) e um teste em `ferramentas/`.
- **Site, API e banco:** sem mudança.
