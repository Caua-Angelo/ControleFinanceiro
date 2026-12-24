# Tasks

## 1. Barra de cima

- [x] 1.1 Criar `Utils/useEhDono.ts`, que consulta a API e diz se a conta é a do dono. Verificação: novo `Utils/useEhDono.test.ts` (dono, outra conta, falha da API).
- [x] 1.2 Mostrar "Versão" à esquerda de "Perfil" em `Components/layout.tsx`, no computador e no menu do celular. Verificação: `Components/layout.test.tsx` (ordem para o dono, ausência para outra conta, uma consulta só ao trocar de tela).

## 2. Visão geral

- [x] 2.1 Tirar o botão de `Pages/index.tsx` e apagar `Components/BotaoVersao.tsx`. Verificação: `Pages/index.abas.test.tsx` (a Visão geral não mostra "Versão").

## 3. Conferência geral

- [x] 3.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
