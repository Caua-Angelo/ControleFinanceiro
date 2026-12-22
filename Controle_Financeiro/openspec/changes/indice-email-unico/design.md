# Design

## Context

- A change `email-unico` normaliza o e-mail na gravação e na busca.
- O Cauã rodou a consulta de contas repetidas no Supabase em 22/12 e liberou o merge.
- As migrations de produção são aplicadas pelo SQL Editor do Supabase, com um script que também registra a migration no histórico do EF.

## Decisions

1. **Índice único comum em `Email`**, e não em `lower("Email")`. O EF Core conhece o índice comum, e a aplicação só grava e-mail normalizado.
2. **A migration normaliza os e-mails antes do índice.** Se a normalização criar uma repetição, a criação do índice falha e nada é aplicado.
3. **`UsuarioRepository.SaveAsync` traduz só a violação de `IX_Usuario_Email`** para "E-mail já cadastrado.". Qualquer outro erro do banco continua subindo como antes.
4. **A conferência antes de gravar continua**, porque evita calcular o hash da senha e responde sem erro de banco no caso comum.

## Risks / Trade-offs

- [Conta alterada por SQL com maiúsculas escapa do índice comum] → a busca já ignora maiúsculas na coluna.
- [Repetidos criados depois da consulta] → o script falha inteiro e não muda nada.

## Migration Plan

Rodar o script no Supabase e depois fazer o merge. O índice funciona também com a versão anterior da API. Para desfazer: `DROP INDEX public."IX_Usuario_Email";` e apagar a linha da migration em `__EFMigrationsHistory`.
