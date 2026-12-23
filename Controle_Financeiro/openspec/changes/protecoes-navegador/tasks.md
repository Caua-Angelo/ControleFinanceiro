# Tasks

## 1. API

- [x] 1.1 Mostrar só as mensagens do sistema e guardar o detalhe dos outros erros no log. Verificação: `Unit/Middlewares/ExceptionMiddlewareTests.cs`.
- [x] 1.2 Não devolver nomes internos quando o JSON é inválido. Verificação: `Integration/Controllers/ProtecoesHttpTests.cs` (falha com a opção desligada).
- [x] 1.3 Cabeçalhos de proteção e `localhost` fora da produção. Verificação: `Integration/Controllers/ProtecoesHttpTests.cs`.

## 2. Site

- [x] 2.1 Política de conteúdo no build e cabeçalhos no `vercel.json`. Verificação: `ferramentas/politicaDeConteudo.test.ts`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, percorrer o site do build no navegador com a política ligada e `openspec validate protecoes-navegador --strict`.

## Workflow follow-up

- Depois do deploy, conferir em produção que login, Resumo, cartões e `/versao` abrem normalmente.
