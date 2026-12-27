# Tasks

## 1. Erros

- [x] 1.1 Filtrar as compras parceladas por categoria. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 1.2 Aceitar até 60 parcelas na nova compra. Verificação: `Components/ModalNovaTransacao.test.tsx`.
- [x] 1.3 Pôr a troca de aba no histórico e o mês no endereço. Verificação: `Pages/index.abas.test.tsx`.
- [x] 1.4 Avisar que o login terminou e voltar para a tela em que a pessoa estava. Verificação: `Services/ApiService.test.ts`, `routes/PrivateRoute.test.tsx` e `Pages/LoginPage.test.tsx`.

## 2. Dia a dia

- [x] 2.1 Abrir a nova transação com a data de hoje e salvar com Enter. Verificação: `Components/ModalNovaTransacao.test.tsx`.
- [x] 2.2 Extrair a edição para um componente próprio e salvar com Enter, também na recorrência. Verificação: novo `Components/ModalEditarLancamento.test.tsx` e `Components/ListaRecorrentes.test.tsx`.
- [x] 2.3 Mostrar a categoria e o título das colunas. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 2.4 Ordenar as listas e escolher 10, 25 ou 50 por página. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 2.5 Criar e editar pelo dia do calendário. Verificação: `Components/CalendarioMes.test.tsx` e `Pages/index.novaTransacao.test.tsx`.
- [x] 2.6 Usar a mesma janela para excluir cartão, compra parcelada, meta e recorrência. Verificação: novo `Components/ModalExcluir.test.tsx` e os testes dessas telas.

## 3. Conta nova

- [x] 3.1 Mostrar os primeiros passos na conta sem lançamentos. Verificação: novo `Components/PrimeirosPassos.test.tsx` e `Pages/index.novaTransacao.test.tsx`.

## 4. Conferência

- [x] 4.1 Atualizar o README. Verificação: `ferramentas/readme.test.ts`.
- [x] 4.2 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
