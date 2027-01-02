# Nome novo do repositório no código

## Why

O repositório passa de `ControleFinanceiro` para `Octapod`. O GitHub redireciona o endereço antigo, mas dois lugares do código ainda o usam: a página Versão, que consulta os commits, e o `SECURITY.md`.

## What Changes

- **Página Versão:** consulta `Caua-Angelo/Octapod`.
- **`SECURITY.md`:** o link do aviso particular usa o nome novo.
- **Um teste** garante que os dois usam o mesmo nome e que o antigo não volta.

Entra só depois que o repositório for renomeado. Antes disso, o nome novo não existe.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `apresentacao-do-repositorio`: os endereços do repositório no código usam o nome atual.

## Impact

- **Site:** `VersaoService.ts`. Nenhuma tela muda de aparência.
- **Fora desta mudança:** as pastas `Controle_Financeiro` e os projetos `ControleFinanceiro.*` continuam com o nome de hoje.
