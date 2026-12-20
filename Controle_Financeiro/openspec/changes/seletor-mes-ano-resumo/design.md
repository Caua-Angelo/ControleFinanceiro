# Design

## Context

- A tela principal (`src/Pages/index.tsx`) carrega tudo de uma vez ao abrir: `listarTransacoes()` (`GET /api/transacoes`), `listarComprasParceladas()` (`GET /api/CompraParcelada`, com as parcelas) e `consultarCartoes()`. Os dois endpoints de listagem filtram pelo `UsuarioId` do token JWT (`TransacaoRepository` e `CompraParceladaRepository` usam `Where(x => x.UsuarioId == usuarioId)`).
- O filtro de período é um `<select>` com "Todos os meses" mais os 12 meses de `gerarMeses()`. O valor vem de `localStorage["filtros-dashboard"].mes`, com "todos" como padrão.
- A regra de "mês de competência" está repetida em `totalGeralDespesas`, `dadosPorMes` e `historicoFaturas`: despesa no cartão com dia da compra maior que `diaFechamento` vai para o mês seguinte; parcela conta no mês de `dataVencimento`.
- O card "Fatura do mês" tem estado próprio (`mesFaturaSelecionado`, iniciado no mês atual) e um `<input type="month">`.
- O front não tem runner de testes (o `package.json` só tem `dev`, `build`, `lint` e `preview`).

## Goals / Non-Goals

**Goals:**
- Seletor de mês e ano que deixe meses futuros habilitados ou não conforme os lançamentos do usuário.
- Uma única função para o mês de competência, usada pelo seletor e pelos cálculos que já existem.
- Teste automatizado da regra de meses disponíveis.

**Non-Goals:**
- Mudar o gráfico de evolução (3/6/12 meses) ou a tela de Transações.
- Paginar ou filtrar por mês as listagens da API.
- Corrigir as diferenças já existentes entre os indicadores (receitas e últimas transações usam a data da transação, o total de despesas usa o mês da fatura).

## Decisions

### 1. Sem endpoint novo: meses futuros calculados no front
O front já tem em memória todos os lançamentos do usuário logado, vindos de endpoints que já respeitam o isolamento entre contas. Calcular os meses ali não traz chamada extra, não abre superfície nova na API e usa exatamente a mesma regra de competência dos indicadores, então um mês habilitado nunca mostra R$ 0,00 por divergência entre front e back.

Alternativa considerada: `GET /api/transacoes/meses-com-lancamento?aPartirDe=YYYY-MM`, devolvendo `["2027-01", "2027-03"]` a partir de transações, compras no cartão (com `DiaFechamento`) e parcelas do usuário do token. Fica para quando as listagens passarem a ser paginadas ou filtradas por mês, porque aí o front deixa de ter todos os dados. Nesse caso, o endpoint MUST usar o `UsuarioId` do token, nunca um parâmetro, e ter teste de integração com duas contas.

### 2. Componente próprio em vez de `<input type="month">`
O `<input type="month">` nativo não permite desabilitar meses específicos (só `min`/`max`) e é exibido de formas diferentes em cada navegador. O novo `src/Components/MonthPicker.tsx` é um botão que mostra o mês escolhido e abre um painel com: setas de ano, nome do ano, grade 4×3 de meses (abreviados em pt-BR via dayjs) e a opção "Todos os meses". Recebe `value` (`"YYYY-MM"` ou `"todos"`), `onChange`, `isMesDisponivel(chave)` e `permiteAnoSeguinte(ano)` (ajuste feito na implementação: a seta de próximo ano depende do conjunto de meses calculado na tela; anos anteriores ao corrente são sempre navegáveis). Fecha com Esc, clique fora ou após a escolha; meses desabilitados usam `disabled` e `aria-disabled`. Segue as cores e classes Tailwind do `<select>` atual.

Dica em mês indisponível (pedido posterior do Cauã): ao passar o mouse ou focar pelo teclado um mês futuro desabilitado, aparece um tooltip pequeno do próprio componente, com o texto "Nenhum lançamento neste mês ainda" nas cores do tema (`#1D2D44`/`#F0EBD8`). Como botão desabilitado não dispara eventos de mouse de forma confiável e o `title` nativo nem sempre aparece nele, o mês fica dentro de um invólucro que recebe hover e foco (`tabIndex=0` só quando indisponível); o tooltip usa `role="tooltip"` e é ligado ao mês por `aria-describedby`. Meses disponíveis não mostram dica.

Alternativa considerada: biblioteca de datepicker. Rejeitada por ser uma dependência nova para um painel simples.

### 3. Utilitário puro para competência e meses disponíveis
`src/Utils/mesesLancamento.ts` exporta:
- `mesCompetenciaTransacao(transacao, cartoes)`: dayjs do mês da fatura para despesa no cartão, mês da data para o resto.
- `mesesComLancamento(transacoes, comprasParceladas, cartoes)`: `Set<string>` de chaves `YYYY-MM` com receita, despesa, investimento, compra no cartão (pelo mês da fatura) ou parcela (pelo vencimento).
- `isMesDisponivel(chave, hoje, meses)`: verdadeiro para o mês corrente e anteriores; para meses futuros, só se a chave estiver no conjunto.
- `temLancamentoAposAno(ano, meses)`: indica se há chave em ano posterior, usado na seta de próximo ano.
- `lerData(valor)` e `cartaoIdDaTransacao(transacao)`: auxiliares para ler só a parte `YYYY-MM-DD` da data e o cartão da transação.

`totalGeralDespesas`, `dadosPorMes` e `historicoFaturas` passam a usar `mesCompetenciaTransacao`, sem mudar o resultado. A navegação para o ano seguinte fica habilitada se existir chave em ano maior que o exibido.

### 4. Estado e persistência
`mesSelecionado` passa a iniciar em `dayjs().format("YYYY-MM")`, ignorando `filtrosSalvos.mes`. O `localStorage` continua gravando só o tipo. `limparFiltros` volta para o mês corrente. Enquanto os dados carregam, meses futuros ficam desabilitados.

### 5. Fatura acompanha o seletor principal
O `onChange` do seletor principal, quando recebe um mês, também chama `setMesFaturaSelecionado`. "Todos os meses" não mexe na fatura. O `<input type="month">` da fatura continua como está.

Alternativa considerada: remover o campo próprio da fatura e usar só o seletor principal. Rejeitada porque "Todos os meses" deixaria a fatura sem mês definido.

### 6. Testes automatizados em todas as tarefas
O `openspec/config.yaml` exige teste escrito no código para toda tarefa que altera código de produção. No front, que hoje não tem runner, entram como devDependencies `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`, com o script `test` (`vitest run`).
- Utilitário: `src/Utils/mesesLancamento.test.ts`, com a data de hoje passada como parâmetro.
- Componente: `src/Components/MonthPicker.test.tsx`.
- Tela: `src/Pages/index.test.tsx`, com os serviços mockados por `vi.mock` e relógio fixo (`vi.setSystemTime`). Testes de caracterização são escritos antes da refatoração para provar que os totais não mudam. O setup do Vitest inclui um stub de `ResizeObserver`, que o Recharts usa e o jsdom não tem.
- API: dois testes de integração confirmando que as listagens não trazem lançamentos de outro usuário, que é a premissa da Decisão 1.

Alternativa considerada: Playwright para testar a tela no navegador. Rejeitada por ser mais pesada para rodar e para manter; o Testing Library cobre os cenários da spec.

## Risks / Trade-offs

- [O domínio não aceita transação com data futura] → na prática, meses futuros são habilitados por compras no cartão após o fechamento e por parcelas; o caso de receita com data futura da spec continua coberto no front (dados antigos ou regra futura), mas não pode ser criado pela API hoje.
- [Volume de dados cresce e a tela carrega tudo] → já é o comportamento atual; quando houver paginação, aplicar a alternativa do endpoint (Decisão 1).
- [Fuso horário: data `2027-01-01T00:00:00` interpretada no dia anterior] → usar a parte `YYYY-MM-DD` da string, como o restante da tela faz com `dayjs(t.data)` sem conversão de fuso; coberto por teste.
- [Usuário perde o mês que tinha salvo] → efeito pedido (mês atual por padrão).
- [Mês escolhido deixa de ter lançamento após exclusão] → o mês continua selecionado até o usuário trocar; o painel mostra o estado atualizado na próxima abertura.

## Migration Plan

Só front-end. Publicar pela Vercel como de costume; rollback é reverter o commit. Nenhuma migração de banco e nenhuma mudança na API do Render.
