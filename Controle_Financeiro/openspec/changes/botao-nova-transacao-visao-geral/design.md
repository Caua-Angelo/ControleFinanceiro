# Design

## Context

- `Pages/index.tsx` monta a barra de filtros na ordem seletor de mês, olhinho, tipo e Limpar.
- O cadastro (estado do formulário, validações, envio e modal) vive dentro de `Components/GestaoTransacoes.tsx`, junto com a lista e a edição. Esse componente só é montado na aba Transações.
- O Resumo já recarrega transações, parceladas e cartões quando `versaoDados` muda.

## Goals / Non-Goals

**Goals:**
- Um único formulário de cadastro para as duas abas.
- Manter o comportamento atual do cadastro na aba Transações.

**Non-Goals:**
- Mudar campos, validações ou visual do formulário.
- Preencher a data a partir do dia ou do mês escolhido.
- Mexer no modal de edição.
- Colocar o botão na aba Cartões.

## Decisions

1. **Extrair `Components/ModalNovaTransacao.tsx`** com as props `aberto`, `onFechar` e `onCriou`. Alternativas descartadas: trocar para a aba Transações com o modal aberto, que tira a pessoa da Visão geral; e copiar o formulário, que duplicaria as validações.
2. **O modal busca o que precisa** (categorias, cartões e usuário logado) quando abre. Assim a Visão geral não carrega categorias e usuário sem necessidade, e um cartão ou categoria novos aparecem na próxima abertura.
3. **O componente fica montado com `aberto` falso**, em vez de ser montado só ao abrir, para manter o comportamento atual: fechar pelo X não apaga o que foi digitado. Salvar limpa o formulário.
4. **`onCriou` incrementa `versaoDados`** na Visão geral. Em `GestaoTransacoes`, recarrega as listas e chama `onAlterou`, como hoje.
5. **Botão na barra de filtros, à esquerda do olhinho**, só na Visão geral, com o mesmo texto e cor do botão da aba Transações. No celular ele ocupa uma linha inteira da barra. O Cauã pediu essa posição depois de ver a primeira versão, com o botão acima dos totais, que gastava uma linha só para ele no computador. Alternativa descartada: no card Últimas transações, que no celular fica no fim da página.
6. **Olhinho movido no JSX**, e não com `order` do CSS, para a ordem do teclado acompanhar a visual. Olhinho e seletor ficam num grupo sem quebra de linha, com espaços um pouco menores no celular, para caberem lado a lado também em 360px.
7. **O modal recebe o foco ao abrir**, porque sem isso o Esc só funcionava depois de clicar num campo.

## Risks / Trade-offs

- [A extração pode quebrar o cadastro da aba Transações] → os testes atuais de `GestaoTransacoes.test.tsx` e `Transacao.test.tsx` continuam sem alteração.
- [Transação cadastrada em outro mês não aparece no mês aberto] → é o comportamento atual da aba Transações; o aviso de sucesso confirma o cadastro.
