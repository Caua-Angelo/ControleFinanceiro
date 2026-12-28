# Tasks

## 1. Entrada e navegação

- [x] 1.1 Abrir a Visão geral depois do login e do cadastro, e em `/login` e `/register` para quem já entrou. Verificação: `Pages/LoginPage.test.tsx` e `Pages/RegisterPage.test.tsx`.
- [x] 1.2 Pôr "← Voltar" em Gerenciar cartões e Imposto de renda. Verificação: `Pages/Cartao.test.tsx` e `Pages/ImpostoDeRenda.test.tsx`.

## 2. Janelas

- [x] 2.1 Juntar `useDialogo` e `usePainelModal` num comportamento só (Esc, clique fora, foco preso e devolvido, fundo parado) e usá-lo em todas as janelas, inclusive a de cartão. Verificação: `Utils/useDialogo.test.tsx` e o teste de cada janela.
- [x] 2.2 Perguntar antes de descartar o que foi digitado. Verificação: `Components/ModalEditarLancamento.test.tsx` e `Pages/Cartao.test.tsx`.

## 3. Campos

- [x] 3.1 Criar o campo em reais que se formata ao digitar e usá-lo em transação, compra parcelada, recorrência, meta e limite de gasto. Verificação: novo `Components/CampoValor.test.tsx`.
- [x] 3.2 Mostrar o erro no campo e levar o foco ao primeiro. Verificação: `Components/ModalNovaTransacao.test.tsx`, `Components/ModalEditarLancamento.test.tsx`, `Components/CardMetas.test.tsx` e `Pages/Cartao.test.tsx`.

## 4. Cadastro em sequência

- [x] 4.1 Criar "Salvar e adicionar outra" e "Duplicar". Verificação: `Components/ModalNovaTransacao.test.tsx` e `Components/GestaoTransacoes.test.tsx`.

## 5. Conferência

- [x] 5.1 Atualizar o README se algo descrito nele mudar. Verificação: `ferramentas/readme.test.ts`.
- [x] 5.2 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas e janelas tocadas, nos modos claro e escuro.
