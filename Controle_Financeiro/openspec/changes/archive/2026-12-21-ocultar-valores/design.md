# Design

## Context

- Os valores em dinheiro são formatados em vários lugares, sem um ponto único:
  - `Utils/formatarValor.ts` (`formatarValor`), usado por `FaixaTotais`, `UltimasTransacoes`, `CardFatura`, `ResumoFatura`, `CustomTooltip`/`DadosDoMes` e `MiniEvolucao` (`aria-label`);
  - `Utils/eixoMoeda.ts` (`formatarEixoMoeda`), via `TickEixoMoeda`, nos eixos dos gráficos;
  - `Utils/calendario.ts` (`valorCurto`), no `CalendarioMes`;
  - `Utils/resumo.ts` (`valorSemCentavos`), no rótulo da aba Cartões em `Pages/index.tsx`;
  - funções locais `formatarValor` e `formatarMoeda` dentro de `GestaoTransacoes.tsx`, usadas tanto na lista e nas compras parceladas quanto nas prévias do formulário;
  - `CardFatura` usa o `formatter` do `Tooltip` do Recharts.
- Porcentagens: `FaixaTotais` ("Despesas · N%" e "N% da receita gasta") e `DadosDoMes` ("% da receita gasto").
- O `localStorage` já guarda `token` e `filtros-dashboard`. Não há contexto React global hoje.
- Ícones são SVG inline (`IconesSecao.tsx`); não há biblioteca de ícones.

## Goals / Non-Goals

**Goals:**
- Um único estado (visível/escondido) que todas as telas leem.
- Um único jeito de formatar valor que respeita esse estado, para que nenhum lugar novo esqueça de esconder.
- Testes Vitest que garantem que nenhum `R$` seguido de número aparece com o modo escondido ligado.

**Non-Goals:**
- Esconder valores no back-end ou na API.
- Proteção contra quem tem acesso ao aparelho (é só um disfarce visual, não segurança).
- Esconder descrições, categorias ou datas.
- Esconder o valor digitado em formulários.

## Decisions

1. **Armazenamento simples com `useSyncExternalStore`** em `src/Utils/valoresVisiveis.ts`, com o hook `useValoresVisiveis()` (`{ visiveis, oculto, alternar }`). Todos os componentes que usam o hook são avisados da troca, sem precisar de provider. Mudou na implementação: a ideia inicial era um contexto React com provider no `layout.tsx`, mas os testes renderizam as telas sem o layout, e o provider obrigaria a embrulhar cada teste. Também acompanha a troca feita em outra aba do navegador (evento `storage`). Alternativa descartada: estado no `Pages/index.tsx` passado por props, que obrigaria a atravessar muitos componentes.
2. **Persistência** na chave `localStorage` `"valores-visiveis"`, com `"0"` para escondido e `"1"` para visível. Valor ausente ou desconhecido = visível. A leitura fica dentro de `try/catch`, para não quebrar em navegador sem `localStorage`.
3. **Funções de formatação recebem o estado**: `formatarValor(valor, { oculto })`, `formatarEixoMoeda(valor, { oculto })`, `valorCurto(item, { oculto })`, `valorSemCentavos(valor, { oculto })` e um `formatarPercentual(valor, { oculto })` compartilhado. Elas continuam puras (fáceis de testar) e o componente passa o estado do hook. Texto oculto: `R$ ••••`; percentual: `••%`; eixo: string vazia.
4. **`GestaoTransacoes`**: as funções locais passam a usar o formatador comum. A lista e as compras parceladas usam o modo do contexto; as prévias do formulário chamam sem `oculto`, para continuar visíveis.
5. **Botão `BotaoOcultarValores`** com ícone SVG de olho aberto/riscado, `aria-pressed`, `aria-label` e `title`, colocado ao lado do `MonthPicker` na barra de filtros do Resumo. Tamanho de toque mínimo de 44px (classe `alvo-toque`, como os outros botões).
6. **Gráficos**: as barras continuam com os dados reais (o desenho não muda). `TickEixoMoeda` devolve texto vazio quando oculto; o `formatter` do `Tooltip` do `CardFatura` e o `DadosDoMes` usam o formatador comum. Com o valor oculto, a porcentagem gasta também perde a cor vermelha de alerta, que entregaria que o gasto passou da receita.
7. **Calendário e últimas transações** mantêm o sinal (`+••••`, `−••••`), como fazem hoje sem o `R$`.

### Decisões confirmadas pelo Cauã
- Botão no Resumo, ao lado do seletor de mês.
- Os valores começam visíveis no primeiro acesso.
- Porcentagens também somem (`••%`).
- Eixos dos gráficos ficam sem números.
- Formulários sempre mostram o valor digitado.

## Risks / Trade-offs

- **Esquecer um lugar novo que formata valor** → mitigação: teste Vitest que renderiza o Resumo inteiro e cada aba com o modo oculto e procura por `R$\s?\d` no texto e nos `aria-label`.
- **Altura dos gráficos sem rótulo no eixo** pode mudar o espaçamento → o eixo mantém a mesma largura reservada; só o texto fica vazio.
- **Saber o sinal (+/−) ainda revela se é receita ou despesa** → aceito: o tipo também aparece pela cor e pela categoria.
