# Tasks

## 1. Back-end

- [ ] 1.1 `Meta` com mês de início, ordem e valor já guardado, sem guardar e retirar. Verificação: `Unit/Domain/MetaTests.cs`.
- [ ] 1.2 Migration e script do Supabase, mantendo as metas atuais. Verificação: `Integration/Migrations/MetasMigrationTests.cs`.
- [ ] 1.3 Criar, alterar e reordenar pela API, separado por conta. Verificação: `Integration/Controllers/MetaControllerTests.cs` e `IsolamentoEntreUsuariosTests.cs`.

## 2. Front-end

- [ ] 2.1 Distribuir a sobra dos meses entre as metas. Verificação: `Utils/metas.test.ts` e `Utils/historicoTotais.test.ts`.
- [ ] 2.2 Card sem "Guardar", com a sobra, a previsão e a ordem. Verificação: `Components/CardMetas.test.tsx`.
- [ ] 2.3 Ligar o card aos lançamentos da Visão geral. Verificação: `Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint e o build. Como complemento, conferir na tela em 390px e 1440px.
