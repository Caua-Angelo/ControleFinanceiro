# Tasks

## 1. Back-end

- [x] 1.1 `Transacao` guarda a marca `Devolucao`, só em Despesa de categoria de despesa, e a recusa nos outros tipos. Verificação: `Unit/Domain/TransacaoTests.cs`.
- [x] 1.2 Migration e script do Supabase (`DevolucaoNasTransacoes.sql`) com a coluna `false` em todos os lançamentos atuais. Verificação: `Integration/Migrations/DevolucaoMigrationTests.cs`.
- [x] 1.3 Criar, editar, listar e importar transações com a marca. Verificação: `Integration/Controllers/TransacaoControllerTests.cs` e `Integration/Controllers/RespostasDaApiTests.cs`.
- [x] 1.4 Lembrete de vencimento com as devoluções e o crédito da fatura anterior. Verificação: `Unit/Services/LembreteVencimentoServiceTests.cs`.

## 2. Front-end

- [x] 2.1 `despesasDoPeriodo` com a devolução negativa, e teste que procura somas de despesa fora dela. Verificação: `Utils/orcamento.test.ts`.
- [x] 2.2 Fatura com as devoluções e o crédito levado à próxima fatura do mesmo cartão. Verificação: `Utils/fatura.test.ts`.
- [x] 2.3 Limite usado com as devoluções. Verificação: `Utils/limiteDoCartao.test.ts`.
- [x] 2.4 Totais, categorias e limites só com o valor descontado, sem texto de devolução; categoria com zero ou menos fora das listas; total e gráficos nunca abaixo de zero. Verificação: `Utils/historicoTotais.test.ts` e `Components/FaixaTotais.test.tsx`.
- [x] 2.5 Caixa "Dinheiro devolvido" nos modais de nova transação e de edição, aviso na categoria "Reembolsos". Verificação: `Components/ModalNovaTransacao.test.tsx` e `Components/ModalEditarLancamento.test.tsx`.
- [x] 2.6 Ação "Registrar devolução" na lista e no calendário. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 2.7 Devolução em verde, com "+" e etiqueta, no calendário e na lista. Verificação: `Utils/calendario.test.ts`.
- [x] 2.8 Análise: "Gastos que se repetem" sem devoluções, "Como você paga" com o valor descontado. Verificação: `Utils/analise.test.ts`.
- [x] 2.9 Imposto de Renda com as devoluções negativas em "Despesas dedutíveis". Verificação: `Utils/impostoDeRenda.test.ts`.
- [x] 2.10 Importação com o estorno no cartão marcado como devolução. Verificação: `Utils/linhasDoExtrato.test.ts`.
- [x] 2.11 Excel e PDF com a devolução negativa em Despesas. Verificação: `Utils/relatorio.test.ts`.
- [x] 2.12 Privacidade e README atualizados. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, conferir no navegador com a API local, nos modos claro e escuro, e passar o WAVE nas telas tocadas.
