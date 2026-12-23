# Proposal

> Registrada depois do merge do PR 80, em 23/12/2026.

## Why

Três PRs do Dependabot estavam parados. O TypeScript 7 (59 e 60) quebra o typescript-eslint, que ainda não aceita essa versão, e o plugin-react 6 (61) só funciona com o Vite 8.

## What Changes

- O build passa a usar o TypeScript 7.1.
- O ESLint usa o TypeScript 6, pelo pacote `@typescript/typescript6`.
- O Vite sobe para a 8 e o plugin-react para a 6, juntos.
- O README mostra as versões novas, o Node mínimo e como rodar os testes do site.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `atualizacao-dependencias`: o build e o lint do site passam a usar versões diferentes do TypeScript.

## Impact

- **Site**: `package.json` e `package-lock.json` das duas pastas do Front-End e `vite.config.ts`. O comportamento das telas não muda.
