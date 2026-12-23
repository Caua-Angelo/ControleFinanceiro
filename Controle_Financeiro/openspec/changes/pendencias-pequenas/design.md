# Design

## Context

- `Transacao` e `Categoria` validam o texto com expressões regulares que não incluem "+". `CompraParcelada` não restringe caracteres.
- O `select-tipo` de `Pages/index.tsx` só oferece Receitas (1) e Despesas (2). Transações, calendário e lista já filtram pelo número do tipo, mas `totalGeralDespesas` só zera quando o tipo é 1, e `evolucaoPorMes` soma as parcelas com qualquer filtro.
- O modal de edição de `GestaoTransacoes.tsx` não tem X, `role="dialog"` nem Esc.
- O `Toaster` de `app.tsx` usa `top-right`, em cima de "Categorias" e "Sair".
- Na aba Transações vazia aparecem a mensagem da lista e a de `Pages/index.tsx`, que só olha as transações comuns.

## Goals / Non-Goals

**Goals:**
- Corrigir os cinco pontos sem mudar o resto das telas.

**Non-Goals:**
- Aceitar outros símbolos (como "/", "&" e "%") na descrição.
- Mudar o cálculo da fatura, que não segue o filtro de tipo.
- Mexer nos modais de Cartões e Categorias ou nas mensagens da Visão geral.
- Converter lançamentos antigos.

## Decisions

1. **Acrescentar só "+" às duas expressões.** Liberar qualquer caractere mudaria uma regra que ninguém pediu para tirar. A categoria entra junto porque "Tesouro IPCA+" também é um nome natural de categoria.
2. **Parcelas contam só com "Todos os tipos" ou "Despesas"**, tanto em `totalGeralDespesas` quanto em `evolucaoPorMes`. Sem isso, o filtro "Investimentos" mostraria despesas e um saldo negativo que não é real.
3. **X e Esc no modal de edição com o mesmo desenho do modal de cadastro**, chamando a mesma função do "Cancelar". O modal recebe o foco ao abrir para o Esc funcionar logo. Durante o salvamento, X e Esc não fecham.
4. **Avisos em `bottom-right` no computador e abaixo do cabeçalho no celular** (`useTelaPequena`). Descer o aviso também no computador cobriria os filtros; usar o rodapé no celular cobriria o "Salvar" dos modais.
5. **`pointer-events: none` nos avisos**, para nunca bloquearem um clique. Perde-se a pausa do aviso ao passar o mouse, que não é usada.
6. **A mensagem de `Pages/index.tsx` fica só na Visão geral.** A lista da aba Transações já tem a própria mensagem, que considera as parceladas.

## Risks / Trade-offs

- [No celular o aviso cobre por 3 segundos parte da barra de abas] → os cliques passam através dele.
- [Alguém com o filtro "Investimentos" salvo abre o Resumo já filtrado] → é o comportamento atual dos outros tipos, e "Limpar" volta para todos.
