# Tasks

## 1. Primeiro PR: aceitar o endereço novo

- [x] 1.1 Liberar `https://octapod.com.br` no CORS, mantendo o endereço antigo. Verificação: `ControleFinanceiro.Test/Integration/Controllers/ProtecoesHttpTests.cs`, com os dois endereços e com endereços parecidos.
- [x] 1.2 Trocar o endereço da prévia do link no `index.html`. Verificação: `src/test/identidade.test.ts`.
- [x] 1.3 Trocar o endereço no `appsettings.Example.json` e no README. Verificação: `ferramentas/readme.test.ts` confere que o README usa o mesmo endereço do `index.html`.
- [x] 1.4 Rodar testes, lint, build e Lighthouse, sem baixar nenhuma nota. Passar o WAVE na tela de login, nos modos claro e escuro.

## 2. Troca nos painéis (Cauã)

- [x] 2.1 Adicionar `octapod.com.br` e `www` na Vercel e criar os registros no Registro.br.
- [x] 2.2 Trocar `Frontend__BaseUrl` no Render para `https://octapod.com.br`.
- [x] 2.3 Conferir em produção: site, `www`, chamadas à API, login e o link de um e-mail de nova senha. Resultado: o login foi conferido até a resposta da API, com um e-mail inexistente (401 com a página aceitando a resposta).

## 3. Segundo PR: redirecionar o endereço antigo

- [x] 3.1 Redirecionar o endereço antigo no `vercel.json`, só para aquele endereço. Verificação: `ferramentas/vercel.test.ts`.
- [x] 3.2 Arquivar esta proposta. O redirecionamento só pode ser conferido em produção: isso é feito logo após o merge, com uma página comum e um link de nova senha, e o resultado fica no PR.
