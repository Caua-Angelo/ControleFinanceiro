# Tasks

## 1. Regras e banco

- [x] 1.1 Criar o modelo `Meta` com as validações de nome, valor e prazo. Verificação: novo `Unit/Domain/MetaTests.cs`.
- [x] 1.2 Mapear a tabela, a migration `AdicionaMetas` e o script do Supabase com RLS ligado. Verificação: novo `Integration/Migrations/MetasMigrationTests.cs` (sobe e desce, dois valores ao mesmo tempo), rodado num Postgres local.

## 2. API

- [x] 2.1 Criar o serviço e as rotas `/api/metas` (listar, criar, alterar, excluir, guardar e retirar), com o limite de 20. Verificação: `Unit/Services/LimitesUsoOpcoesTests.cs`, novo `Integration/Controllers/MetaControllerTests.cs` e `IsolamentoEntreUsuariosTests.cs`.

## 3. Site

- [x] 3.1 Calcular o progresso e o valor por mês. Verificação: novo `Utils/metas.test.ts` (com prazo, sem prazo, prazo vencido, concluída, arredondamento).
- [x] 3.2 Criar o `CardMetas` com os modais de meta e de guardar ou retirar. Verificação: novo `Components/CardMetas.test.tsx` (vazio, criar, editar, excluir, guardar, retirar, erro da API, olhinho).
- [x] 3.3 Mostrar o card na Visão geral, abaixo do "Orçamento". Verificação: `Pages/index.abas.test.tsx` (não muda com o mês nem com o tipo).

## 4. Conferência geral

- [x] 4.1 Rodar os testes do back-end, inclusive os de Postgres, e `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
- [x] 4.2 Antes do merge, o Cauã roda o script no Supabase.
