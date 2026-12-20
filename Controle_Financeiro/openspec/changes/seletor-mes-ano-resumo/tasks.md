# Tasks

## 1. Preparação do front

- [x] 1.1 Criar a branch `feature/seletor-mes-ano` a partir da `main` e verificar com `git status` que a árvore está limpa
  - Nota: a árvore não estava limpa só pelos arquivos não rastreados do próprio OpenSpec (`openspec/`, `.claude/`, `.agents/skills/`), que foram levados para a branch de propósito. Tarefa sem código de produção, portanto sem teste.
- [x] 1.2 Adicionar como devDependencies `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`; configurar `test` no `vite.config.ts` (`environment: "jsdom"`, `setupFiles: "./src/test/setup.ts"`) e o script `"test": "vitest run"`; criar `src/test/setup.ts` com o `jest-dom` e um stub de `ResizeObserver` (usado pelo Recharts); verificar com `src/test/setup.test.ts`, um teste que renderiza um elemento simples e usa `toBeInTheDocument`, passando em `npm test`
  - Nota: o teste ficou em `src/test/setup.test.tsx` (e não `.ts`) porque renderiza JSX. Também entrou `@testing-library/dom`, dependência obrigatória (peer) do `@testing-library/react` 16. O `setup.ts` faz `cleanup()` e limpa o `localStorage` após cada teste.

## 2. Regra de competência e meses disponíveis

- [x] 2.1 Criar `src/Utils/mesesLancamento.ts` com `mesCompetenciaTransacao`, `mesesComLancamento` e `isMesDisponivel` (design.md, Decisão 3) junto com `src/Utils/mesesLancamento.test.ts`, cobrindo: receita futura, investimento futuro, despesa no cartão antes e depois do fechamento, virada de ano (compra em dezembro após o fechamento cai em janeiro), parcela futura, cartão sem `diaFechamento`, mês passado sem lançamento disponível, mês corrente sempre disponível, mês futuro sem lançamento indisponível e data `YYYY-MM-01T00:00:00` no mês certo; verificar com `npm test -- mesesLancamento`
- [x] 2.2 Antes de mexer na tela, criar `src/Pages/index.test.tsx` com testes de caracterização: renderizar a tela com `listarTransacoes`, `listarComprasParceladas` e `consultarCartoes` mockados (`vi.mock`) e data fixa (`vi.setSystemTime`), e conferir os valores de Receitas, Despesas, Investimentos, Saldo e "Fatura do mês" para um mês com despesa comum, despesa no cartão após o fechamento e parcela; verificar que passam com o código atual em `npm test -- index`
- [x] 2.3 Trocar a lógica repetida em `totalGeralDespesas`, `dadosPorMes` e `historicoFaturas` de `src/Pages/index.tsx` por `mesCompetenciaTransacao`; verificar que os testes de caracterização de `src/Pages/index.test.tsx` continuam passando sem alteração

## 3. Componente seletor de mês e ano

- [x] 3.1 Criar `src/Components/MonthPicker.tsx` (botão com o mês escolhido, painel com setas de ano, grade de 12 meses em pt-BR e opção "Todos os meses"; meses indisponíveis com `disabled`/`aria-disabled`; seta de próximo ano desabilitada sem lançamentos em anos seguintes; fecha com Esc, clique fora e após escolher) junto com `src/Components/MonthPicker.test.tsx`, cobrindo: rótulo do mês escolhido, troca de ano pelas setas, clique num mês disponível chama `onChange` com `YYYY-MM`, mês indisponível desabilitado e sem chamar `onChange`, seta de próximo ano desabilitada, "Todos os meses" chama `onChange("todos")`, fechamento com Esc e com clique fora; verificar com `npm test -- MonthPicker` e `npm run lint`
  - Nota: o componente recebe também `permiteAnoSeguinte(ano)`, porque a regra da seta de próximo ano (anos anteriores ao corrente sempre navegáveis; a partir do ano corrente, só com lançamento em ano posterior) depende do conjunto de meses calculado na tela. Ver design.md, Decisão 2.

- [x] 3.2 Mostrar, no `MonthPicker`, uma dica discreta ("Nenhum lançamento neste mês ainda") ao passar o mouse ou focar pelo teclado um mês indisponível, com `role="tooltip"` e `aria-describedby`; adicionar em `src/Components/MonthPicker.test.tsx` os testes "hover em mês indisponível mostra a dica, e ela some ao tirar o mouse", "hover em mês disponível não mostra a dica" e "dica aparece com o foco do teclado no mês indisponível"; verificar com `npm test -- MonthPicker`, `npm run lint` e `npm run build`

## 4. Integração na tela principal

- [x] 4.1 Em `src/Pages/index.tsx`, iniciar `mesSelecionado` no mês corrente, parar de restaurar e gravar `mes` no `localStorage` (manter `tipo`) e fazer `limparFiltros` voltar ao mês corrente; adicionar em `src/Pages/index.test.tsx` os testes "abre no mês corrente mesmo com outro mês salvo no localStorage", "tipo salvo continua sendo restaurado" e "Limpar volta ao mês corrente e a Todos os tipos"; verificar com `npm test -- index`
- [x] 4.2 Substituir o `<select id="select-mes">` e `gerarMeses()` pelo `MonthPicker`, calculando os meses disponíveis com `useMemo` sobre `transacoes`, `comprasParceladas` e `cartoes` (meses futuros desabilitados enquanto carrega); adicionar em `src/Pages/index.test.tsx` os testes "mês futuro com parcela fica habilitado e, ao escolher, Despesas soma as parcelas", "mês futuro sem lançamento fica desabilitado", "mês de ano anterior pode ser escolhido e mostra R$ 0,00 sem lançamentos", "Todos os meses soma lançamentos de qualquer mês" e "meses futuros ficam desabilitados enquanto os dados carregam"; verificar com `npm test -- index` e `npm run lint`
- [x] 4.3 Fazer a escolha de um mês no seletor principal atualizar `mesFaturaSelecionado` ("Todos os meses" não altera a fatura), mantendo o campo "Mês da fatura" independente; adicionar em `src/Pages/index.test.tsx` os testes "fatura acompanha o mês escolhido no seletor", "Todos os meses não muda o mês da fatura" e "trocar o Mês da fatura não muda o seletor principal"; verificar com `npm test -- index`
  - Nota: na massa de teste, a 3ª parcela do "Notebook" foi movida de março para fevereiro de 2027 para março ter exatamente as duas parcelas de R$ 100,00 do cenário da spec; isso não afeta dezembro de 2026, e as asserções da caracterização (2.2) não mudaram.

## 5. Isolamento entre contas na API

- [x] 5.1 Adicionar em `Back-End/ControleFinanceiro.Test/Integration/Controllers/TransacaoControllerTests.cs` o teste `Get_ListarTransacoes_NaoRetornaTransacoesDeOutroUsuario` e em `CompraParceladaTests.cs` o teste `Get_ListarComprasParceladas_NaoRetornaComprasDeOutroUsuario` (dois usuários, cada um com lançamento futuro, e a listagem de um não traz os do outro), garantindo a premissa da Decisão 1 do design; verificar com `dotnet test --filter "FullyQualifiedName~NaoRetorna"`
  - Nota: o domínio não aceita transação com data futura (`Transacao.ValidateDomain`), então o "lançamento futuro" de cada conta no teste de transações é uma compra no cartão com data de hoje (cuja fatura pode cair no mês seguinte); no teste de compras parceladas, as parcelas vencem nos meses seguintes. Teste de integração roda com o banco em memória da `CustomWebApplicationFactory`, sem Postgres.
- [x] 5.2 Adicionar em `src/Utils/mesesLancamento.test.ts` o caso "só considera os lançamentos recebidos", com uma parcela futura de outro usuário fora da lista, e verificar com `npm test -- mesesLancamento`
  - Nota: o caso está em `mesesLancamento.test.ts` ("só considera os lançamentos recebidos").

## 6. Verificação integrada

- [x] 6.1 Rodar `npm test`, `npm run lint` e `npm run build` no front e `dotnet test` no back e confirmar que todos passam
  - Resultado: `npm test` 41/41, `npm run lint` sem erros, `npm run build` ok (só o aviso já existente de chunk > 500 kB), `dotnet test` 157 aprovados, 0 falhas, 1 ignorado (`InvestimentoMigrationTests`, que só roda com `TEST_POSTGRES_CONNECTION` e não tem relação com esta change).
- [x] 6.2 Como complemento aos testes automatizados, com a API local apontando para o banco `controle_financeiro_dev`, rodar o front (`npm run dev`) e conferir na tela os cenários de `specs/resumo-filtro-mensal/spec.md`, incluindo o login com uma segunda conta; anotar o resultado de cada cenário
  - Conferido pelo Cauã em 20/12/2026 na tela (front em localhost:5173 com a API local), incluindo a dica nos meses indisponíveis.

## Workflow follow-up

- Revisar a change com o Cauã antes do merge.
- Publicar o front na Vercel e conferir a tela em produção.
- Arquivar a change com o fluxo de archive do OpenSpec.
