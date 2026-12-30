# Tasks

## 1. Criar a comparação local

- [x] 1.1 Criar a página independente de comparação com cinco variantes e valores fictícios comuns; cobrir as cinco opções e os rótulos no teste `src/Pages/PrevisualizacaoAnimacoesBarraPage.test.tsx` e executar o teste Vitest.
- [x] 1.2 Implementar o botão que reinicia as cinco animações juntas e o estado final para movimento reduzido; cobrir os dois comportamentos em `src/Pages/PrevisualizacaoAnimacoesBarraPage.test.tsx` e executar o teste Vitest.

## 2. Restringir a página ao desenvolvimento e validar a tela

- [x] 2.1 Registrar `/dev/animacoes-barra` apenas em desenvolvimento; cobrir o acesso condicional em um teste de rotas e confirmar com `npm run build` que a página não está disponível na build de produção.
- [ ] 2.2 Conferir a página em desktop e celular, nos modos claro e escuro, e passar o WAVE; registrar qualquer limitação encontrada.
- [ ] 2.3 Executar `npm test`, `npm run lint`, `npm run build` e `npm run lighthouse` na pasta `Front-End/Controle_Financeiro`; todos devem passar.
