# Tasks

## 1. API

- [ ] 1.1 Aceitar `manterConectado` no login (sem o campo, vale falso) e gerar o token com 30 ou 2 dias. Verificação: `ControleFinanceiro.Test/Unit/Services/JwtServiceTests.cs` (os dois prazos).
- [ ] 1.2 Cobrir o login pela API com a opção marcada, desmarcada e sem o campo. Verificação: `ControleFinanceiro.Test/Integration/Controllers/DuracaoLoginTests.cs`.
- [ ] 1.3 Cobrir que a troca de senha derruba um login de 30 dias. Verificação: `ControleFinanceiro.Test/Integration/Controllers/SessaoAposTrocaSenhaTests.cs`.

## 2. Site

- [ ] 2.1 Enviar a escolha em `AuthService.ts`. Verificação: `src/Services/AuthService.test.ts`.
- [ ] 2.2 Colocar a opção "Manter conectado por 30 dias" na tela de login, desmarcada por padrão. Verificação: `src/Pages/LoginPage.test.tsx` (desmarcada ao abrir; marcada e desmarcada chegam certas ao login).

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back-end e os testes, lint e build do front-end, sem erros.
- [ ] 3.2 Conferir a tela de login no computador e no celular.
- [ ] 3.3 Depois de publicado, o Cauã abre /versao para confirmar site e API no ar e entra de novo com a opção marcada no Chrome da rotina.
