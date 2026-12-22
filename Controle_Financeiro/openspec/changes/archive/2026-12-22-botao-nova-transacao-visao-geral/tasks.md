# Tasks

## 1. Olhinho

- [x] 1.1 Mover `BotaoOcultarValores` para antes do `MonthPicker` em `Pages/index.tsx`. Verificação: `Pages/index.ocultarValores.test.tsx` (o botão vem antes do seletor de mês no documento, nas três abas).

## 2. Modal compartilhado

- [x] 2.1 Extrair o cadastro de `GestaoTransacoes.tsx` para `Components/ModalNovaTransacao.tsx` (`aberto`, `onFechar`, `onCriou`), com busca de categorias, cartões e usuário ao abrir. Verificação: novo `Components/ModalNovaTransacao.test.tsx` (não aparece fechado, cadastra transação e compra parcelada, fecha pelo X e por Esc sem cadastrar, mantém o que foi digitado ao fechar e reabrir, limpa depois de salvar, continua aberto se a API falhar).
- [x] 2.2 Usar o `ModalNovaTransacao` em `GestaoTransacoes`, recarregando as listas e avisando o Resumo. Verificação: `Components/GestaoTransacoes.test.tsx` e `Pages/Transacao.test.tsx` passam sem alteração.

## 3. Botão na Visão geral

- [x] 3.1 Adicionar "+ Nova transação" na barra de filtros, à esquerda do olhinho e só na Visão geral, em `Pages/index.tsx`, abrindo o modal e recarregando o Resumo ao salvar. Verificação: novo `Pages/index.novaTransacao.test.tsx` (abre o modal, salva e continua na Visão geral com totais, calendário e últimas transações atualizados, compra parcelada atualiza a fatura, fica logo antes do olhinho, aparece em mês sem lançamentos, não aparece na aba Cartões).

## 4. Conferência geral

- [x] 4.1 Rodar `npm test`, `npm run lint` e `npm run build` sem erros e conferir na tela, em 390px e no computador, a posição do olhinho e do botão (complemento dos testes acima; prints só no local).
