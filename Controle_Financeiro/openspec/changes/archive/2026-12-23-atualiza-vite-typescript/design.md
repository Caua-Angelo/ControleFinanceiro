# Design

## Context

O TypeScript 7 não traz a API que o typescript-eslint usa. A Microsoft recomenda instalar as duas versões lado a lado.

## Decisions

- **Nomes trocados no `package.json`**: `typescript` aponta para `@typescript/typescript6`, que o ESLint importa, e `@typescript/native` aponta para o TypeScript 7, que fornece o comando `tsc`. A alternativa era ficar no TypeScript 5.9 até o typescript-eslint aceitar o 7.
- **Extensão `.ts` nos imports do `vite.config.ts`**: o Vite 8 avisa que vai exigir isso em uma versão futura.

## Risks / Trade-offs

- São duas versões do TypeScript instaladas. Quando o typescript-eslint aceitar o 7, dá para voltar a um pacote só.
