## Context

- **Hoje:** `src/Pages/index.tsx` monta o `CardEvolucao` (`cardEvolucao`) só na aba `evolucao`.
- **Abas:** a lista de abas vem de `src/Utils/resumo.ts` (`IdAbaResumo`, `ABAS_VALIDAS`, `abaDaUrl`).
- **Período em comum:** o mini card (`MiniEvolucao`) e o `CardEvolucao` já usam o mesmo estado `period` (3, 6 ou 12) e a mesma função `escolherMesDoGrafico`.
- **Cálculo dos meses:** `dadosPorMes` no `index.tsx` monta `period` meses até o atual mais os 4 seguintes, a partir de todas as transações e parcelas. A API já devolve tudo, sem filtro de data (`GET /transacoes` e `GET /CompraParcelada`), então qualquer intervalo pode ser calculado no front.
- **O que o `CardEvolucao` já tem:**
  - a caixinha do mês (`CaixaDoMes`), que fecha com Esc e com `pointerdown` fora dela;
  - rolagem horizontal no celular;
  - o eixo `TickEixoMoeda`.
- **Modais:** os do projeto usam `createPortal` para `document.body`, sem foco preso. Não há biblioteca de modal, e não vamos adicionar pacote.

## Goals / Non-Goals

**Goals:**
- Três abas, e `?aba=evolucao` cai na Visão geral.
- Botão de expandir no mini card, que abre o `CardEvolucao` num modal acessível: foco preso, Esc, X, clique fora e devolução do foco.
- Manter tudo o que o gráfico grande faz hoje.
- Período livre no modal, com De/Até e atalhos, sem mexer no mini card.

**Non-Goals:**
- Mudar o desenho do gráfico, a dica do mini card ou a caixinha do celular.
- Criar um componente de modal genérico para o projeto todo. O modal de evolução fica próprio; outros modais podem adotá-lo depois.

## Decisions

1. **Remover a aba.**
   - Tirar `evolucao` de `IdAbaResumo`, de `ABAS_VALIDAS` e da lista de abas do `index.tsx`.
   - `abaDaUrl("evolucao")` passa a devolver `visao-geral`, sem código especial. A regra de aba desconhecida já faz isso.
2. **Botão de expandir no cabeçalho do mini card.**
   - Fica à direita do grupo 3m/6m/12m: ícone de "expandir" (setas para os cantos) em SVG inline, com `aria-label="Expandir gráfico de evolução"` e `alvo-toque`.
   - O `MiniEvolucao` recebe `onExpandir`.
   - Alternativa descartada: tornar o card inteiro clicável. Iria conflitar com o clique nos meses.
3. **`ModalEvolucao` novo** (`src/Components/ModalEvolucao.tsx`).
   - Usa `createPortal` com `role="dialog"`, `aria-modal="true"` e `aria-labelledby` apontando para o título "Evolução financeira" do card.
   - Ao abrir, foca o X.
   - Tab e Shift+Tab circulam entre os focáveis do modal.
   - Fecha com Esc, com o X e com `mousedown` no fundo (overlay), mas não dentro do painel.
   - Ao fechar, devolve o foco ao elemento que o abriu, guardado numa ref.
   - O conteúdo é o `CardEvolucao` atual, com as mesmas props.
4. **Esc com a caixinha aberta.**
   - O primeiro Esc fecha só a caixinha; o segundo fecha o modal.
   - O modal ignora o Esc quando a caixinha (`[data-testid="caixa-mes"]`) está aberta dentro dele.
   - O clique fora da caixinha, mas dentro do modal, fecha só a caixinha, porque ela já escuta `pointerdown` fora dela.
5. **Clicar num mês no modal** (decisão do Cauã: "Modal fica aberto com a caixinha").
   - Troca o Período e abre a caixinha.
   - O modal continua aberto, para o usuário comparar meses sem reabrir.
   - Os totais atrás do modal já mudam, e aparecem ao fechar.
6. **Celular.**
   - Abaixo de `sm`, o painel tem `fixed inset-0` com rolagem vertical interna.
   - No computador, o painel é centralizado com `max-w-5xl`.
   - A rolagem horizontal do gráfico de 12 meses continua dentro do `CardEvolucao`, como hoje.
7. **Cálculo por intervalo** (`src/Utils/evolucaoPorMes.ts`).
   - A função `evolucaoPorMes({ transacoes, compras, cartoes, tipo, de, ate })` devolve um item por mês de `de` até `ate` ("YYYY-MM"), com as mesmas regras de hoje: compra no cartão no mês da fatura, parcela no mês do vencimento e investimento pela categoria.
   - O mini card a chama com `de = atual − (period − 1)` e `ate = atual + 4`, sem mudar o que mostra.
8. **Período livre no modal** (decisão do Cauã).
   - O modal guarda o próprio `{ de, ate }`, iniciado com os mesmos meses do mini card, e não mexe no `period` do mini card.
   - No modal, o grupo 3m/6m/12m do `CardEvolucao` dá lugar aos campos De e Até, cada um com o `MonthPicker` (sem "Todos os meses"), e aos atalhos.
   - **De:** meses depois de Até ficam desabilitados.
   - **Até:** meses antes de De ficam desabilitados, e mês futuro só fica habilitado com lançamento (a mesma `mesDisponivel` do Período).
   - **Atalhos:**
     - 3m, 6m, 12m e 24m: `de = atual − (N − 1)` e `ate` = último mês disponível entre o atual e os 4 seguintes.
     - "Tudo": `de` = primeiro mês com lançamento e `ate` = último mês com lançamento.
     - O atalho ativo fica marcado só enquanto De e Até batem com ele.
   - **Muitos meses:** o gráfico já rola na horizontal quando os meses não cabem. Com mais de 12 meses, a largura mínima por mês vale também no computador, e a rolagem abre no fim, como no celular (`rolagemDoMes`).
   - Alternativa descartada: um seletor de anos inteiros. Seria menos flexível do que o Cauã pediu.

## Risks / Trade-offs

- [Testes que abriam a aba Evolução] → `index.grafico.test.tsx` e partes de `index.test.tsx` passam a abrir o modal pelo botão. Uma função de teste `abrirGraficoExpandido` evita repetição.
- [Foco preso feito à mão] → Cobrir com teste de Tab e Shift+Tab nas pontas. Os focáveis são buscados a cada Tab, porque a caixinha muda o conteúdo.
- [Spec `layout-telas` ainda fala do card Evolução financeira na tela] → Os requisitos do gráfico (colunas, legibilidade no celular) continuam valendo dentro do modal. Não mudam nesta change.
- [Link salvo com `?aba=evolucao`] → Cai na Visão geral, onde o botão de expandir está visível.
- [Intervalos longos, como 5 anos ou 60 colunas] → Rolagem horizontal com largura mínima por mês. Não agrupa por ano nesta change.
- [Mexer no cálculo do mini card] → A extração para `evolucaoPorMes` vem com teste comparando o resultado com o de hoje, para 3, 6 e 12 meses.
