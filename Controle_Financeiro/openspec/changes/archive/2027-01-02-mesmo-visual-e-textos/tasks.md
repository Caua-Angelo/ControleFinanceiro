# Tasks

## 1. Peças

- [x] 1.1 Botão principal e "Cancelar" com uma medida só. Verificação: `test/mesmoVisual.test.ts`, que procura as classes antigas nas telas.
- [x] 1.2 Campo único em todos os formulários. Verificação: `test/mesmoVisual.test.ts`.
- [x] 1.3 Janela única, com a do cartão igual às outras. Verificação: `Components/Janela.test.tsx` e `Pages/Cartao.test.tsx`.
- [x] 1.4 Opção escolhida em roxo. Verificação: `Components/CardFatura.test.tsx` e `test/mesmoVisual.test.ts`.

## 2. Listas

- [x] 2.1 Gerenciar cartões, Todo mês e Parceladas em linhas. Verificação: `Pages/Cartao.test.tsx`, `Components/ListaRecorrentes.test.tsx` e `Components/ComprasParceladas.test.tsx`.
- [x] 2.2 Lista vazia, carregando e páginas num formato só. Verificação: `Components/ListaVazia.test.tsx`, `Components/Paginacao.test.tsx` e os testes das listas.

## 3. Textos e regras

- [x] 3.1 Nomes, maiúsculas, datas, sinal de menos e explicações no "i". Verificação: `test/textosDoSite.test.ts` e `test/explicacoesNoI.test.ts`.
- [x] 3.2 Medidas no `DESIGN.md`. Verificação: `ferramentas/agentes.test.ts`.

## 4. Conferência

- [x] 4.1 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE em todas as telas, nos modos claro e escuro, e conferir em 320px, 390px, 820px e 1440px.
