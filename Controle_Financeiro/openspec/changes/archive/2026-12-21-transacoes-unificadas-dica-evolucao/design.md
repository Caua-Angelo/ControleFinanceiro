# Design

## Context

- O mini card (`MiniEvolucao`) é feito de botões em HTML/CSS, sem Recharts. Hoje o clique chama `onEscolher` e abre a `CaixaDoMes`. A dica da aba Evolução vem do `Tooltip` do Recharts e usa `DadosDoMes`.
- A aba Transações (`index.tsx` com `ListaTransacoes`) mostra, só para leitura, as transações do mês do Período com o filtro de tipo da barra. Ela tem o botão "Gerenciar transações →".
- `/transacao` (`Transacao.tsx`, cerca de 1.670 linhas) tem o formulário "Adicionar transação" (normal ou parcelada) e a lista "Suas transações", com todos os meses, filtros de descrição, tipo e categoria, o seletor Todas / À vista / Parceladas, paginação de 6, modais de edição, exclusão, expandir e pagar parcelas.
- O menu já não tem "Transações". Quem chega em `/transacao` vem por "Gerenciar transações", "Parceladas →" ou um endereço salvo.

## Goals / Non-Goals

**Goals:**
- Dica ao passar o mouse no mini card, com o mesmo conteúdo da caixinha.
- Uma só tela de transações, sem perder nenhuma função de `/transacao`.

**Non-Goals:**
- Mudar a API, as regras de cálculo ou o visual dos modais de edição.
- Mudar a aba Evolução: ela continua com a caixinha ao clicar.

## Decisions

1. **Computador ou celular pela capacidade de hover.** Uso `matchMedia("(hover: hover) and (pointer: fine)")`, num hook ao lado de `useTelaPequena`, em vez de olhar a largura da tela. Assim, um tablet com mouse tem a dica e um celular deitado, com 844px, fica com a caixinha. A alternativa por largura erra nesses dois casos.
2. **Dica do mini card em HTML.** No `onMouseEnter`/`onFocus` do botão do mês aparece um balão `role="tooltip"` com `DadosDoMes`, ligado por `aria-describedby`. Ele abre logo abaixo do mini card (`top-full`), por cima do card de baixo, preso à borda do lado do mês (mês na metade esquerda → borda esquerda, e vice-versa). Assim não cobre as colunas: o mini card é estreito e baixo, e um balão dentro dele sempre escondia o mês do meio. Tem `pointer-events-none`, para não roubar o mouse e piscar. Some no `onMouseLeave`/`onBlur` e com Esc. A alternativa era usar o `Tooltip` do Recharts, mas o mini card não usa Recharts.
3. **Caixinha só onde não há hover** (decisão do Cauã: "Só troca o mês"). No computador, a dica cobre a leitura e o clique só escolhe o mês, sem duas janelas com o mesmo conteúdo. No celular a caixinha continua, porque não há hover.
4. **Tela única dentro da aba Transações** (decisão do Cauã: "Na aba Transações do Resumo"). O conteúdo de `Transacao.tsx` vira o componente `GestaoTransacoes`, que recebe do Resumo o mês do Período, o filtro de tipo, o seletor `lista` e o aviso `onAlterou`. A aba renderiza esse componente. `App.tsx` troca a rota `transacao` por `<Navigate to="/?aba=transacoes" replace />`, mantendo `lista=parceladas` quando presente. Alternativa: manter `/transacao` e fazer da aba um atalho. Ela foi descartada porque o Cauã pediu para fundir e o Resumo já tem o Período e os totais.
5. **Lista segue o Período** (decisão do Cauã: "Lista do mês + cadastro em modal"). Transações normais são filtradas pelo mês da data. Compras parceladas entram quando têm parcela com vencimento no mês. "Todos os meses" mostra tudo. O filtro "Tipo" do card sai, porque já existe o "Todos os tipos" da barra. Descrição, categoria e Todas / À vista / Parceladas ficam. O seletor lê e grava `?lista=` (`normais` ou `parceladas`; sem o parâmetro, todas).
6. **Cadastro em modal** (mesma decisão do item 5). O botão "+ Nova transação", roxo e principal da aba, abre num modal o mesmo formulário de hoje, com os campos de parcelamento e cartão. Ao salvar, o modal fecha e o Resumo recarrega transações e compras, para os totais e o calendário se atualizarem.
7. **Cada um busca seus dados, e o Resumo recarrega no aviso.** O `GestaoTransacoes` continua buscando transações, compras, categorias, cartões e usuário, como a página fazia, porque precisa de categorias e usuário, que o Resumo não carrega. Depois de criar, editar, excluir ou pagar parcela, ele chama `onAlterou`, e o Resumo busca de novo, para os totais, o calendário e a Visão geral se atualizarem. A alternativa era passar tudo por props. Ela foi descartada na implementação porque mudaria muito o componente extraído e arriscaria perder comportamento da página antiga.

## Risks / Trade-offs

- [`Transacao.tsx` é grande e tem muitos testes] → Extrair em passos: primeiro mover o componente sem mudar o comportamento, com os testes atuais passando renderizados dentro da aba, e só depois ligar o Período e o modal.
- [Endereços salvos em `/transacao`] → Redirecionar com `replace`, mantendo `lista=parceladas`.
- [Dica cobrindo o gráfico] → O balão abre abaixo do mini card, sem receber o mouse.
- [Hover em notebook com tela de toque] → Vale o que `matchMedia` informa. Se ele disser que há hover, o toque também escolhe o mês e a dica aparece no foco.

## Migration Plan

- Só front-end. O deploy é pela Vercel ao fazer merge na `main`. Para voltar atrás, basta reverter o merge; não há dado para migrar.
