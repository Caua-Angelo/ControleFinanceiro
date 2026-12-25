# Tasks

## 1. Back-end

- [ ] 1.1 Aceitar % ou reais em `Orcamento`, com ou sem categoria. Verificação: `Unit/Domain/OrcamentoTests.cs`.
- [ ] 1.2 Criar a migration e o script do Supabase, mantendo os limites atuais. Verificação: `Integration/Migrations/OrcamentosMigrationTests.cs`.
- [ ] 1.3 Listar e gravar os novos limites pela API, separados por conta. Verificação: `Integration/Controllers/OrcamentoControllerTests.cs`.

## 2. Front-end

- [ ] 2.1 Calcular o limite em reais e a receita usada na conta. Verificação: `Utils/orcamento.test.ts`.
- [ ] 2.2 Janela "Definir limites" com o total e a troca entre % e R$. Verificação: `Components/CardOrcamento.test.tsx`.
- [ ] 2.3 Card Orçamento com limites em %. Verificação: `Components/CardOrcamento.test.tsx`.
- [ ] 2.4 Limite do total no card de totais. Verificação: `Components/FaixaTotais.test.tsx`.
- [ ] 2.5 Olhinho fechado e ligação com o Período. Verificação: `Components/ocultarValores.test.tsx` e `Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint e o build. Como complemento, conferir na tela em 390px e 1440px.
