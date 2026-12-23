# Tasks

## 1. Back-end

- [ ] 1.1 Aceitar "+" em `Transacao.cs` e `Categoria.cs`. Verificação: `Unit/Domain/TransacaoTests.cs` e `Unit/Domain/CategoriaTests.cs` ("+" aceito ao criar e editar; "!" e "@" ainda recusados) e `Integration/Controllers/TransacaoControllerTests.cs` (POST com "Tesouro IPCA+ 2035" salva a descrição igual).

## 2. Filtro de investimentos

- [ ] 2.1 Em `Utils/evolucaoPorMes.ts`, somar parcelas só com "todos" ou Despesas. Verificação: `Utils/evolucaoPorMes.test.ts` (tipos 1 e 3 sem despesa de parcela; tipo 2 e "todos" com ela).
- [ ] 2.2 Adicionar "Investimentos" ao `select-tipo` de `Pages/index.tsx` e zerar as despesas nesse filtro. Verificação: `Pages/index.test.tsx` (totais, calendário e lista só com o investimento; "Limpar" volta a "Todos os tipos").

## 3. Modal de edição

- [ ] 3.1 Colocar X, Esc, foco inicial e `role="dialog"` no modal de edição de `GestaoTransacoes.tsx`. Verificação: `Components/GestaoTransacoes.test.tsx` (X e Esc fecham sem chamar a API, em transação e em compra parcelada; durante o salvamento não fecham).

## 4. Avisos

- [ ] 4.1 Mudar a posição do `Toaster` em `app.tsx` e deixar os cliques passarem. Verificação: `App.test.tsx` (posição no computador e no celular; aviso com `pointer-events: none`).

## 5. Mensagem duplicada

- [ ] 5.1 Mostrar "Não há lançamentos para os filtros selecionados." só na Visão geral. Verificação: `Pages/index.abas.test.tsx` (aba vazia com uma mensagem só; mês só com parcelada sem nenhuma).

## 6. Conferência geral

- [ ] 6.1 Rodar os testes do back-end e `npm test`, `npm run lint` e `npm run build` no front-end sem erros. Como complemento, conferir na tela em 390px e 1440px que o aviso não cobre o menu.
