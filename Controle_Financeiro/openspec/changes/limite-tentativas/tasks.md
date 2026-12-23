# Tasks

## 1. API

- [x] 1.1 Ler o IP do visitante de `CF-Connecting-IP`. Verificação: `Integration/Controllers/LimitesAcessoTests.cs` (falha com o `X-Forwarded-For` antigo).
- [x] 1.2 Limitar login (10) e cadastro (5) por IP a cada 15 minutos. Verificação: `Integration/Controllers/LimitesAcessoTests.cs`.

## 2. Site

- [x] 2.1 Mostrar o aviso de muitas tentativas no login. Verificação: `src/Pages/LoginPage.test.tsx` e `src/Pages/RegisterPage.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, a API local com Postgres e `openspec validate limite-tentativas --strict`.

## Workflow follow-up

- Depois do deploy, conferir em produção que o limite de uma rede não bloqueia outra.
