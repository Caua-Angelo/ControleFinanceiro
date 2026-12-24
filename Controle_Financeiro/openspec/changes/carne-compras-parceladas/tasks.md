# Tasks

## 1. Lista com carnê

- [ ] 1.1 Levar as imagens dos cartões para `Utils/imagemDoCartao.ts` e usar em `CardFatura.tsx`. Verificação: `Utils/imagemDoCartao.test.ts` e os testes atuais de `Components/CardFatura.test.tsx`.
- [ ] 1.2 Criar `Components/ComprasParceladas.tsx` com o total em aberto, a lista e o carnê da compra escolhida. Verificação: `Components/ComprasParceladas.test.tsx` (escolher compra, folhas pagas, próxima e futuras, valores escondidos).
- [ ] 1.3 Pagar e reabrir pelas folhas, editar e excluir pela capa, com editar bloqueado quando há parcela paga. Verificação: `Components/ComprasParceladas.test.tsx`.
- [ ] 1.4 No celular, abrir o carnê embaixo da compra e fechar ao tocar de novo. Verificação: `Components/ComprasParceladas.test.tsx` (tela pequena simulada).

## 2. Aba Transações

- [ ] 2.1 Usar o componente em `GestaoTransacoes.tsx`, com 6 compras por página e sem o botão "Ver parcelas". Verificação: `Components/GestaoTransacoes.test.tsx` (pagar pela folha, paginação) e `Pages/Transacao.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela de 360px a 1440px, com 2 e com 60 parcelas.
