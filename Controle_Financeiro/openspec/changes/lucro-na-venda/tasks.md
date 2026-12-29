# Tasks

## 1. Back-end

- [x] 1.1 `Transacao` guarda a quantidade, só em Investimento e em Receita da categoria "Vendas", e recusa zero, negativa ou com mais de 8 casas. Verificação: `Unit/Domain/TransacaoTests.cs`.
- [x] 1.2 Migration e script do Supabase com a coluna vazia, sem mudar os lançamentos atuais. Verificação: `Integration/Migrations/QuantidadeMigrationTests.cs`.
- [x] 1.3 Criar, editar e listar transações com a quantidade. Verificação: `Integration/Controllers/TransacaoControllerTests.cs` e `Integration/Controllers/RespostasDaApiTests.cs`.

## 2. Front-end

- [x] 2.1 `Utils/precoMedio.ts` com o preço médio, a posição e o custo de cada venda, e os casos sem cálculo. Verificação: `Utils/precoMedio.test.ts`.
- [x] 2.2 `Utils/valorNosTotais.ts` com o que cada lançamento soma em Receitas e Investimentos. Verificação: `Utils/valorNosTotais.test.ts`.
- [x] 2.3 Totais do Resumo, da Visão geral, da Análise e da evolução passando por `valorNosTotais`, com a sobra igual à de antes. Verificação: `Utils/historicoTotais.test.ts`.
- [x] 2.4 Card e dica com "resgatado", gráficos com o mês negativo em zero. Verificação: `Components/FaixaTotais.test.tsx`.
- [x] 2.5 Campo Quantidade nos modais de nova transação e de edição, com preço médio, posição e resultado na venda. Verificação: `Components/CampoQuantidade.test.tsx` e `Utils/lerQuantidade.test.ts`.
- [x] 2.6 Calendário e lista mostram o resultado da venda, com o valor vendido no detalhe. Verificação: `Utils/calendario.test.ts`.
- [x] 2.7 "No que você investe" e o "Já tenho investido" descontam o custo das vendas. Verificação: `Utils/analise.test.ts` e `Utils/projecao.test.ts`.
- [x] 2.8 Imposto de Renda continua com o valor vendido. Verificação: `Utils/impostoDeRenda.test.ts`.
- [x] 2.9 Excel e PDF com a venda em duas linhas. Verificação: `Utils/relatorioDaVenda.test.ts`.
- [x] 2.10 Privacidade e README atualizados. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, conferir no navegador com a API local, nos modos claro e escuro, e passar o WAVE nas telas tocadas.
