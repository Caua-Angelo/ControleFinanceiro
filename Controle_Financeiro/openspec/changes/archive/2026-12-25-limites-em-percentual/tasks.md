# Tasks

## 1. Back-end

- [x] 1.1 Aceitar % ou reais em `Orcamento`, com ou sem categoria. Verificação: `Unit/Domain/OrcamentoTests.cs`.
- [x] 1.2 Criar a migration e o script do Supabase, mantendo os limites atuais. Verificação: `Integration/Migrations/OrcamentosMigrationTests.cs`.
- [x] 1.3 Listar e gravar os novos limites pela API, separados por conta. Verificação: `Integration/Controllers/OrcamentoControllerTests.cs`.

## 2. Front-end

- [x] 2.1 Calcular o limite em reais e a receita usada na conta. Verificação: `Utils/orcamento.test.ts`.
- [x] 2.2 Janela "Definir limites" com o total e a troca entre % e R$. Verificação: `Components/CardOrcamento.test.tsx`.
- [x] 2.3 Card Orçamento com limites em %. Verificação: `Components/CardOrcamento.test.tsx`.
- [x] 2.4 Limite do total no card de totais. Verificação: `Components/FaixaTotais.test.tsx`.
- [x] 2.5 Olhinho fechado e ligação com o Período. Verificação: `Components/ocultarValores.test.tsx` e `Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, o lint e o build. Como complemento, conferir na tela em 390px e 1440px.
