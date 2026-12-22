# Proposal

## Why

O cadastro confere se o e-mail já existe e só depois grava. Dois pedidos iguais no mesmo instante passam os dois pela conferência e criam duas contas. Só o banco consegue impedir isso.

## What Changes

- Índice único no e-mail da tabela `Usuario`.
- Os e-mails já gravados são normalizados (minúsculas, sem espaços nas pontas) antes de criar o índice.
- Quando o banco recusa o cadastro, a API responde o mesmo 409 "E-mail já cadastrado." de hoje.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: o cadastro único passa a valer também para pedidos simultâneos.

## Impact

- **Banco**: migration `IndiceUnicoEmailUsuario`, aplicada à mão no Supabase antes do merge.
- **API**: `ConfigurationUsuario` e `UsuarioRepository`. Rotas e mensagens não mudam.
- **Site**: sem mudança.
