# Proposal

## Why

A escolha entre modo claro e escuro fica só no navegador. Quem escolhe o escuro no computador abre o celular no claro. O Cauã pediu para salvar a escolha na conta.

## What Changes

- O clique no botão de lua e sol também grava o tema na conta.
- Ao abrir o site com login, o tema da conta vale no aparelho.
- O navegador continua com uma cópia, para a tela abrir na cor certa sem piscar.
- Conta sem tema gravado recebe o que já foi escolhido naquele navegador. Sem nenhuma escolha, continua valendo o modo do aparelho.
- O botão não muda.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `modo-escuro`: a escolha passa a acompanhar a conta.

## Impact

- **Banco**: coluna nova `Tema` em `Usuario`, vazia nas contas atuais. O script do Supabase precisa rodar antes do merge.
- **Back-End**: `GET /api/usuarios/me` devolve `tema`, e `PUT /api/usuarios/me/tema` grava.
- **Front-End**: `BotaoTema`, `layout.tsx` e um arquivo novo, `Utils/temaDaConta.ts`.
- **Testes**: xUnit e Vitest em cada tarefa.
