# Tasks

## 1. Erros

- [ ] 1.1 Filtrar as compras parceladas por categoria. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [ ] 1.2 Aceitar até 60 parcelas na nova compra. Verificação: `Components/ModalNovaTransacao.test.tsx`.
- [ ] 1.3 Pôr a troca de aba no histórico e o mês no endereço. Verificação: `Pages/index.test.tsx`.
- [ ] 1.4 Avisar que o login terminou e voltar para a tela em que a pessoa estava. Verificação: `Services/ApiService.test.ts`, `routes/PrivateRoute.test.tsx` e `Pages/LoginPage.test.tsx`.

## 2. Dia a dia

- [ ] 2.1 Abrir a nova transação com a data de hoje e salvar com Enter. Verificação: `Components/ModalNovaTransacao.test.tsx`.
- [ ] 2.2 Extrair a edição para um componente próprio e salvar com Enter, também na recorrência. Verificação: novo `Components/ModalEditarLancamento.test.tsx` e `Components/ListaRecorrentes.test.tsx`.
- [ ] 2.3 Mostrar a categoria e o título das colunas. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [ ] 2.4 Ordenar as listas e escolher 10, 25 ou 50 por página. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [ ] 2.5 Criar e editar pelo dia do calendário. Verificação: `Components/CalendarioMes.test.tsx` e `Pages/index.test.tsx`.
- [ ] 2.6 Usar a mesma janela para excluir cartão, compra parcelada, meta e recorrência. Verificação: novo `Components/ModalExcluir.test.tsx` e os testes dessas telas.

## 3. Conta nova

- [ ] 3.1 Mostrar os primeiros passos na conta sem lançamentos. Verificação: novo `Components/PrimeirosPassos.test.tsx` e `Pages/index.test.tsx`.

## 4. Conferência

- [ ] 4.1 Atualizar o README. Verificação: `ferramentas/readme.test.ts`.
- [ ] 4.2 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
