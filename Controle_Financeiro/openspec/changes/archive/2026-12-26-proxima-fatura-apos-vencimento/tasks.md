## 1. API

- [x] 1.1 `Usuario` guarda a opção, com migration e script do Supabase, falsa nas contas atuais. Verificar em `Integration/Migrations/ProximaFaturaMigrationTests.cs`.
- [x] 1.2 Ler e gravar pela API, separado por conta. Verificar em `Integration/Controllers/ProximaFaturaTests.cs` e `RespostasDaApiTests.cs`.

## 2. Site

- [x] 2.1 Calcular o mês em que o Resumo abre. Verificar em `src/Utils/mesDeAbertura.test.ts`.
- [x] 2.2 Usar esse mês na Visão geral, nas Transações e nos Cartões até a pessoa escolher outro, com a linha que explica a troca. Verificar em `src/Pages/index.abas.test.tsx`.
- [x] 2.3 Opção no Perfil, inclusive a falha ao gravar. Verificar em `src/Pages/Perfil.test.tsx`.

## 3. Conferência

- [x] 3.1 Rodar os testes da API e, no site, `npm run lint`, `npm test`, `npm run build` e `npm run lighthouse`.
- [x] 3.2 Passar o WAVE em Visão geral, Transações, Cartões e Perfil, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
