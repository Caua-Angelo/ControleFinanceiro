## 1. API

- [ ] 1.1 `Usuario` guarda a opção, com migration e script do Supabase, falsa nas contas atuais. Verificar em `Integration/Migrations/ProximaFaturaMigrationTests.cs`.
- [ ] 1.2 Ler e gravar pela API, separado por conta. Verificar em `Integration/Controllers/ProximaFaturaTests.cs`.

## 2. Site

- [ ] 2.1 Calcular o mês em que a aba abre. Verificar em `src/Utils/fatura.test.ts`: véspera, no dia, dia seguinte, cartões com dias diferentes, vencimento em fim de semana, mês sem fatura, sem cartão e virada de ano.
- [ ] 2.2 Usar esse mês na aba Cartões até a pessoa escolher outro, com o mês no nome da aba. Verificar em `src/Pages/index.abas.test.tsx`, com a opção ligada, desligada e com a preferência indisponível.
- [ ] 2.3 Mostrar a linha que explica a troca. Verificar em `src/Components/CardFatura.test.tsx`.
- [ ] 2.4 Opção no Perfil, inclusive a falha ao gravar. Verificar em `src/Pages/Perfil.test.tsx`.

## 3. Conferência

- [ ] 3.1 Rodar os testes da API e, no site, `npm run lint`, `npm test`, `npm run build` e `npm run lighthouse`.
- [ ] 3.2 Passar o WAVE em Cartões, Perfil e Visão geral, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
