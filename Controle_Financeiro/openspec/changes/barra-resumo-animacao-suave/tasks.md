# Tasks

## 1. Suavizar o preenchimento

- [x] 1.1 Ajustar `enche-parte` em `src/index.css` para usar uma progressão contínua com desaceleração suave e sem quique, preservando a ordem das partes e terminando em menos de 2 segundos; verificar os tempos e a curva no teste de animação.
- [x] 1.2 Ajustar a entrada dos rótulos para acompanhar suas partes e manter o estado final imediato quando `prefers-reduced-motion` estiver ativo; verificar as regras de movimento reduzido no teste de animação.

## 2. Cobrir o comportamento e verificar a tela

- [x] 2.1 Atualizar `src/Components/FaixaTotais.test.tsx` para cobrir a ordem gasto/investido/sobrou, a estabilidade das partes ao trocar o mês e o uso dos balões durante a transição; verificar com Vitest.
- [x] 2.2 Criar ou atualizar `src/theme/animacoes.test.ts` para verificar que a animação da barra não tem ressalto, termina em menos de 2 segundos e não roda com movimento reduzido; verificar com Vitest.
- [ ] 2.3 Rodar `npm test`, `npm run lint`, `npm run build` e `npm run lighthouse` na pasta `Front-End/Controle_Financeiro`; todos devem passar.
- [ ] 2.4 Conferir visualmente a barra na Visão geral em desktop e celular, no modo claro e escuro, e passar o WAVE nos dois temas; registrar limitações caso alguma verificação manual não esteja disponível.
