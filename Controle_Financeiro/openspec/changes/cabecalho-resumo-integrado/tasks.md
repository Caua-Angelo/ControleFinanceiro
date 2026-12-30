# Tasks

## 1. Reutilizar navegação e ações da conta

- [x] 1.1 Extrair marcação reutilizável para links da conta, sair, tema e menu móvel; manter a barra das rotas não relacionadas igual e verificar com `npm test -- src/Components/layout.test.tsx`.

## 2. Integrar o cabeçalho do Resumo

- [x] 2.1 Compor marca, abas, filtros e ações numa única superfície; cobrir a renderização integrada, a navegação por abas e os controles aplicáveis com Vitest em `src/Pages/index.abas.test.tsx` e `src/Components/layout.test.tsx`, e verificar com `npm test -- src/Pages/index.abas.test.tsx src/Components/layout.test.tsx`.
- [ ] 2.2 Ajustar o layout para larguras desktop, intermediárias e 390px; atualizar `src/Components/layout.test.tsx` ou criar `src/Components/CabecalhoResumo.test.tsx` para verificar a presença e acessibilidade dos grupos, e confirmar sem overflow horizontal no navegador.

## 3. Verificar a interface

- [ ] 3.1 Rodar `npm run lint`, `npm test`, `npm run build` e `npm run lighthouse` em `Front-End/Controle_Financeiro` e registrar os resultados.
- [ ] 3.2 Conferir a tela do Resumo em modo claro e escuro com a extensão WAVE, além das larguras desktop, intermediária e 390px; registrar a conferência manual.


