# Tasks

## 1. Back-end

- [ ] 1.1 `Transacao` guarda o custo da venda, só em Receita da categoria "Vendas", e recusa valor negativo. Verificação: `Unit/Domain/TransacaoTests.cs`.
- [ ] 1.2 Migration e script do Supabase com a coluna vazia, sem mudar os lançamentos atuais. Verificação: `Integration/Migrations/CustoDaVendaMigrationTests.cs`.
- [ ] 1.3 Criar, editar e listar transações com o custo, separado por conta. Verificação: `Integration/Controllers/TransacaoControllerTests.cs` e `RespostasDaApiTests`.

## 2. Front-end

- [ ] 2.1 `Utils/valorNosTotais.ts` com o que cada lançamento soma em Receitas e Investimentos. Verificação: `Utils/valorNosTotais.test.ts`.
- [ ] 2.2 Totais do Resumo, da Visão geral, da Análise, do relatório e da evolução passando por `valorNosTotais`, com a sobra igual à de antes. Verificação: `Utils/historicoTotais.test.ts`, `Utils/analise.test.ts`, `Utils/relatorio.test.ts` e `Utils/somasPeloValorNosTotais.test.ts`.
- [ ] 2.3 Gráficos e cards com Investimentos negativos. Verificação: `Components/CurvasDaAnalise.test.tsx` e o teste de sobreposição do Lighthouse.
- [ ] 2.4 Campo "Quanto você pagou" nos modais de nova transação e de edição, com o resultado calculado. Verificação: `Components/ModalNovaTransacao.test.tsx` e `Components/ModalEditarLancamento.test.tsx`.
- [ ] 2.5 Calendário e lista mostram o resultado da venda, com o valor vendido no detalhe. Verificação: testes do calendário e da aba Transações.
- [ ] 2.6 "No que você investe" e o "Já tenho investido" descontam o custo das vendas. Verificação: `Utils/projecao.test.ts` e `Components/AbaInvestimentos.test.tsx`.
- [ ] 2.7 Imposto de Renda continua com o valor vendido. Verificação: `Utils/impostoDeRenda.test.ts`.
- [ ] 2.8 Excel de exportação com a coluna do custo. Verificação: teste da exportação.
- [ ] 2.9 Privacidade e README atualizados. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, conferir no navegador com a API local, nos modos claro e escuro, e passar o WAVE nas telas tocadas.
